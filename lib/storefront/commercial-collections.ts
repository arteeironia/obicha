import type {Design} from './catalog'

export type CollectionInput = {
  title: string; description: string; image_url: string; focus: number;
  position: number; active: boolean; featured: boolean;
  categorySlugs: string[]; productIds: number[];
}
export type CommercialCollection = CollectionInput & {slug: string}
export const COLLECTION_COVER = { aspectRatio: '16 / 9', width: '100%', objectFit: 'cover', display: 'block' } as const
export const collectionPath = (slug: string) => '/campanha/' + encodeURIComponent(slug)
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const slugify = (s: string) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function validateCollection(body: Record<string, unknown>): CollectionInput {
  const {title, description, image_url, focus, position, active, featured, categorySlugs, productIds} = body
  if (typeof title !== 'string' || !slugify(title) || title.trim().length > 100)
    throw new Error('Informe um título válido (até 100 caracteres).')
  if (typeof description !== 'string' || description.trim().length > 700)
    throw new Error('A descrição deve ter até 700 caracteres.')
  if (typeof image_url !== 'string' || image_url.length > 2000)
    throw new Error('Capa inválida.')
  if (image_url && image_url !== '/obicha-ui/looks/233.webp') {
    let url: URL | undefined
    try { url = new URL(image_url) } catch {}
    if (!url || url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com' || url.username || url.password)
      throw new Error('Envie a capa pelo campo de imagem.')
  }
  if (typeof focus !== 'number' || !Number.isInteger(focus) || focus < 0 || focus > 100 ||
      typeof position !== 'number' || !Number.isInteger(position) || position < 0 || position > 9999 ||
      typeof active !== 'boolean' || typeof featured !== 'boolean') throw new Error('Enquadramento, posição ou visibilidade inválidos.')
  if (!Array.isArray(categorySlugs) || categorySlugs.length > 50 ||
      categorySlugs.some(s => typeof s !== 'string' || !/^[a-z0-9-]{1,100}$/.test(s)))
    throw new Error('Selecione categorias válidas.')
  if (!Array.isArray(productIds) || productIds.length > 250 ||
      productIds.some(id => !Number.isSafeInteger(id) || id <= 0) || (active && !productIds.length))
    throw new Error('Selecione estampas válidas. Uma coleção publicada precisa de ao menos uma estampa.')
  return {title: title.trim(), description: description.trim(), image_url, focus, position, active, featured,
    categorySlugs: [...new Set(categorySlugs)], productIds: [...new Set(productIds)]}
}

export function orderCollections(rows: CommercialCollection[]) {
  return [...rows].sort((a,b) => a.position - b.position || a.title.localeCompare(b.title, 'pt-BR') || a.slug.localeCompare(b.slug))
}
export function collectionProducts(row: CommercialCollection, products: Design[]) {
  const byId = new Map<number, Design>()
  for (const product of products) for (const id of [product.id, ...product.aliases]) byId.set(id, product)
  return [...new Set(row.productIds.flatMap(id => {const product = byId.get(id); return product ? [product] : []}))]
}
