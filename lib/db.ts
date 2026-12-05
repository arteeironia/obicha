import { tipToePost, tipToePostSummary } from './tip-toe-post'
import {ensureCatalog} from './storefront/migrate-catalog'
import {supplier,model} from './storefront/catalog'
// v3 - postgres client + memory cache
import postgres from 'postgres'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL não configurada')
}

const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' })

// ===== CACHE =====
const cache = new Map<string, { data: any; expires: number }>()
const TTL = 5 * 60 * 1000      // 5 minutos — padrão
const TTL_SHORT = 30 * 1000    // 30 segundos — produtos e destaques

function getCache(key: string) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expires) { cache.delete(key); return null }
  return entry.data
}

function setCache(key: string, data: any, short = false) {
  cache.set(key, { data, expires: Date.now() + (short ? TTL_SHORT : TTL) })
}

function invalidateCache(...keys: string[]) {
  keys.forEach(k => cache.delete(k))
}

export function invalidateProductCache(){for(const key of cache.keys())if(key.startsWith('products_')||key==='featured_products')cache.delete(key)}

// ===== PRODUTOS =====
export async function getRespiraStats() {
  const [{ count }] = await sql`SELECT COUNT(*) FROM quit_profiles`
  const recent = await sql`SELECT display_name, quit_at, created_at FROM quit_profiles ORDER BY created_at DESC LIMIT 5`
  return { total: parseInt(count), recent }
}

export async function getFeaturedProducts() {
  await ensureCatalog()
  const cached = getCache('featured_products')
  if (cached) return cached
  const data = await sql`SELECT * FROM products WHERE featured = true AND (catalog_group_id IS NULL OR catalog_group_id=id) ORDER BY collection_name ASC, created_at DESC`
  setCache('featured_products', data, true)
  return data
}

function slugify(text: string): string {
  return text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

export async function getProductBySlug(slug: string) {
  await ensureCatalog()
  const [product] = await sql`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`
  return product || null
}

export async function getProducts(category?: string) {
  await ensureCatalog()
  const key = `products_${category || 'all'}`
  const cached = getCache(key)
  if (cached) return cached
  const data = category && category !== 'todos'
    ? await sql`SELECT * FROM products WHERE category = ${category} AND (catalog_group_id IS NULL OR catalog_group_id=id) ORDER BY created_at DESC`
    : await sql`SELECT * FROM products WHERE catalog_group_id IS NULL OR catalog_group_id=id ORDER BY created_at DESC`
  setCache(key, data, true)
  return data
}

export async function createProduct(data: {
  name: string; category: string; price: string; link: string
  image_url?: string; description?: string; featured?: boolean; collection_name?: string; supplier?: string
  show_on_site?: boolean; manual_variants?: any[]; hidden?:boolean
}) {
  await ensureCatalog()
  const pendingUntil=new Date(Date.now()+48*3600000).toISOString()
  const options=(data.manual_variants?.length?data.manual_variants:data.link?[{type:model(data.category),link:data.link,price:data.price,active:true,available:true}]:[]).map(v=>supplier(v.link)==='reserva'?{...v,availability_source:v.availability_source||'manual',pending_until:v.pending_until||pendingUntil}:v)
  const baseSlug = slugify(data.name)
  const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-6)}`
  const [product] = await sql`
    INSERT INTO products (name, category, price, link, image_url, description, featured, collection_name, supplier, show_on_site, manual_variants, slug, hidden)
    VALUES (${data.name}, ${data.category}, ${data.price}, ${data.link}, ${data.image_url || null}, ${data.description || null}, ${data.featured ?? false}, ${data.collection_name || null}, ${data.supplier || null}, ${data.show_on_site ?? false}, ${sql.json(options)}, ${uniqueSlug}, ${data.hidden ?? false})
    RETURNING *`
  invalidateCache('featured_products', 'products_all', `products_${data.category}`)
  return product
}

export async function updateProduct(id: number, data: Partial<{
  name: string; category: string; price: string; link: string
  image_url: string; description: string; featured: boolean; collection_name: string; supplier: string
  show_on_site: boolean; manual_variants: any[]; expected_updated_at:string; hidden:boolean
}>) {
  await ensureCatalog()
  const [product] = await sql`
    UPDATE products SET
      name = COALESCE(${data.name ?? null}, name),
      category = COALESCE(${data.category ?? null}, category),
      price = COALESCE(${data.price ?? null}, price),
      link = COALESCE(${data.link ?? null}, link),
      image_url = COALESCE(${data.image_url ?? null}, image_url),
      description = COALESCE(${data.description ?? null}, description),
      featured = COALESCE(${data.featured ?? null}, featured),
      collection_name = COALESCE(${data.collection_name ?? null}, collection_name),
      supplier = COALESCE(${data.supplier ?? null}, supplier),
      show_on_site = COALESCE(${data.show_on_site ?? null}, show_on_site),
      manual_variants = COALESCE(${data.manual_variants ? sql.json(data.manual_variants) : null}, manual_variants),
      hidden = COALESCE(${data.hidden ?? null}, hidden),
      updated_at = NOW()
    WHERE id = ${id} AND (${data.expected_updated_at ?? null}::timestamptz IS NULL OR date_trunc('milliseconds',updated_at)=${data.expected_updated_at ?? null}::timestamptz) RETURNING *`
  invalidateCache('featured_products', 'products_all', `products_${data.category}`)
  return product
}

export async function deleteProduct(id: number) {
  await ensureCatalog()
  await sql`DELETE FROM products WHERE id = ${id} OR catalog_group_id = ${id}`
  invalidateCache('featured_products', 'products_all')
}

// ===== POSTS SOCIAIS =====
export async function getSocialPosts(platform?: string) {
  const key = `social_${platform || 'all'}`
  const cached = getCache(key)
  if (cached) return cached
  const data = platform
    ? await sql`SELECT * FROM social_posts WHERE platform = ${platform} ORDER BY created_at DESC`
    : await sql`SELECT * FROM social_posts ORDER BY created_at DESC`
  setCache(key, data)
  return data
}

export async function createSocialPost(data: { platform: string; url: string }) {
  const [post] = await sql`INSERT INTO social_posts (platform, url) VALUES (${data.platform}, ${data.url}) RETURNING *`
  invalidateCache('social_all', `social_${data.platform}`)
  return post
}

export async function deleteSocialPost(id: number) {
  await sql`DELETE FROM social_posts WHERE id = ${id}`
  invalidateCache('social_all')
}

// ===== PINS PINTEREST =====
export async function getPinterestPins() {
  const cached = getCache('pinterest')
  if (cached) return cached
  const data = await sql`SELECT * FROM pinterest_pins ORDER BY created_at DESC`
  setCache('pinterest', data)
  return data
}

export async function createPinterestPin(data: { image_url: string; pin_url?: string }) {
  const [pin] = await sql`INSERT INTO pinterest_pins (image_url, pin_url) VALUES (${data.image_url}, ${data.pin_url || null}) RETURNING *`
  invalidateCache('pinterest')
  return pin
}

export async function deletePinterestPin(id: number) {
  await sql`DELETE FROM pinterest_pins WHERE id = ${id}`
  invalidateCache('pinterest')
}

// ===== BLOG =====
export async function getBlogPosts(onlyPublished = true) {
  const key = `blog_${onlyPublished ? 'published' : 'all'}`
  const cached = getCache(key)
  if (cached) return cached
  const data = onlyPublished
    ? await sql`SELECT id, title, slug, excerpt, cover_image, published, created_at FROM blog_posts WHERE published = true OR slug = ${tipToePost.slug} ORDER BY created_at DESC`
    : await sql`SELECT id, title, slug, excerpt, cover_image, published, created_at FROM blog_posts ORDER BY created_at DESC`
  if (!onlyPublished) {
    setCache(key, data)
    return data
  }

  const publishedPosts = data.filter(post => post.published)
  if (!data.some(post => post.slug === tipToePost.slug)) {
    const publishedAt = Date.parse(tipToePostSummary.created_at)
    const firstOlderPost = publishedPosts.findIndex(post => new Date(post.created_at).getTime() < publishedAt)
    publishedPosts.splice(firstOlderPost < 0 ? publishedPosts.length : firstOlderPost, 0, tipToePostSummary)
  }

  setCache(key, publishedPosts)
  return publishedPosts
}

export async function getBlogPostBySlug(slug: string) {
  const key = `blog_slug_${slug}`
  const cached = getCache(key)
  if (cached) return cached
  const [post] = await sql`SELECT * FROM blog_posts WHERE slug = ${slug}`
  if (post) setCache(key, post)
  return post ?? (slug === tipToePost.slug ? tipToePost : null)
}

export async function createBlogPost(data: {
  title: string; slug: string; excerpt?: string; content: string; cover_image?: string; published?: boolean
}) {
  const [post] = await sql`
    INSERT INTO blog_posts (title, slug, excerpt, content, cover_image, published)
    VALUES (${data.title}, ${data.slug}, ${data.excerpt || null}, ${data.content}, ${data.cover_image || null}, ${data.published ?? false})
    RETURNING *`
  invalidateCache('blog_published', 'blog_all')
  return post
}

export async function updateBlogPost(id: number, data: Partial<{
  title: string; slug: string; excerpt: string; content: string; cover_image: string; published: boolean
}>) {
  const [post] = await sql`
    UPDATE blog_posts SET
      title = COALESCE(${data.title ?? null}, title),
      slug = COALESCE(${data.slug ?? null}, slug),
      excerpt = COALESCE(${data.excerpt ?? null}, excerpt),
      content = COALESCE(${data.content ?? null}, content),
      cover_image = COALESCE(${data.cover_image ?? null}, cover_image),
      published = COALESCE(${data.published ?? null}, published),
      updated_at = NOW()
    WHERE id = ${id} RETURNING *`
  invalidateCache('blog_published', 'blog_all', `blog_slug_${data.slug}`)
  return post
}

export async function deleteBlogPost(id: number) {
  await sql`DELETE FROM blog_posts WHERE id = ${id}`
  invalidateCache('blog_published', 'blog_all')
}

// ===== HIGHLIGHTS =====
export async function getHighlights(onlyActive = true) {
  const key = `highlights_${onlyActive ? 'active' : 'all'}`
  const cached = getCache(key)
  if (cached) return cached
  const data = onlyActive
    ? await sql`
        SELECT h.*, json_agg(hi.* ORDER BY hi.position ASC) FILTER (WHERE hi.id IS NOT NULL) as images
        FROM highlights h
        LEFT JOIN highlight_images hi ON hi.highlight_id = h.id
        WHERE h.active = true AND (h.expires_at IS NULL OR h.expires_at > NOW())
        GROUP BY h.id ORDER BY h.position ASC, h.created_at DESC`
    : await sql`
        SELECT h.*, json_agg(hi.* ORDER BY hi.position ASC) FILTER (WHERE hi.id IS NOT NULL) as images
        FROM highlights h
        LEFT JOIN highlight_images hi ON hi.highlight_id = h.id
        GROUP BY h.id ORDER BY h.position ASC, h.created_at DESC`
  setCache(key, data, true)
  return data
}

export async function createHighlight(data: {
  type: string; title: string; position?: number; active?: boolean
  original_price?: string; promo_price?: string; expires_at?: string; link?: string
}) {
  const [h] = await sql`
    INSERT INTO highlights (type, title, position, active, original_price, promo_price, expires_at, link)
    VALUES (${data.type}, ${data.title}, ${data.position ?? 0}, ${data.active ?? true},
            ${data.original_price || null}, ${data.promo_price || null},
            ${data.expires_at || null}, ${data.link || null})
    RETURNING *`
  invalidateCache('highlights_active', 'highlights_all')
  return h
}

export async function updateHighlight(id: number, data: Partial<{
  title: string; position: number; active: boolean
  original_price: string; promo_price: string; expires_at: string; link: string
}>) {
  const [h] = await sql`
    UPDATE highlights SET
      title = COALESCE(${data.title ?? null}, title),
      position = COALESCE(${data.position ?? null}, position),
      active = COALESCE(${data.active ?? null}, active),
      original_price = COALESCE(${data.original_price ?? null}, original_price),
      promo_price = COALESCE(${data.promo_price ?? null}, promo_price),
      expires_at = COALESCE(${data.expires_at ?? null}, expires_at),
      link = COALESCE(${data.link ?? null}, link)
    WHERE id = ${id} RETURNING *`
  invalidateCache('highlights_active', 'highlights_all')
  return h
}

export async function deleteHighlight(id: number) {
  await sql`DELETE FROM highlights WHERE id = ${id}`
  invalidateCache('highlights_active', 'highlights_all')
}

export async function addHighlightImage(highlight_id: number, image_url: string, position: number) {
  const [img] = await sql`
    INSERT INTO highlight_images (highlight_id, image_url, position)
    VALUES (${highlight_id}, ${image_url}, ${position}) RETURNING *`
  invalidateCache('highlights_active', 'highlights_all')
  return img
}

export async function deleteHighlightImage(id: number) {
  await sql`DELETE FROM highlight_images WHERE id = ${id}`
  invalidateCache('highlights_active', 'highlights_all')
}

export async function reorderHighlights(updates: { id: number; position: number }[]) {
  for (const u of updates) {
    await sql`UPDATE highlights SET position = ${u.position} WHERE id = ${u.id}`
  }
  invalidateCache('highlights_active', 'highlights_all')
}

// ===== SITE CONFIG =====
export async function getSiteConfig() {
  const cached = getCache('site_config')
  if (cached) return cached
  const rows = await sql`SELECT key, value FROM site_config WHERE key NOT IN ('homepage_content', 'reserva_reviews', 'commercial_collections_v1')`
  const data = Object.fromEntries(rows.map((r: any) => [r.key, r.value]))
  if (data.loja_url && supplier(data.loja_url) === 'penca') {
    data.loja_url = 'https://www.obicha.com.br/produtos'
  }
  setCache('site_config', data)
  return data
}

export async function updateSiteConfig(key: string, value: string) {
  await sql`
    INSERT INTO site_config (key, value) VALUES (${key}, ${value})
    ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()`
  invalidateCache('site_config')
}

// ===== ADMIN CONFIG =====
export async function getAdminConfig() {
  const [config] = await sql`SELECT * FROM admin_config LIMIT 1`
  return config
}

export async function updateAdminPassword(hashedPassword: string) {
  await sql`UPDATE admin_config SET password_hash = ${hashedPassword}, updated_at = NOW()`
}

