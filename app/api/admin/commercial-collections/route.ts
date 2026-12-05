import {NextRequest, NextResponse} from 'next/server'
import {requireAdmin} from '@/lib/admin-access'
import {getCollections, getProductsWithCollections} from '@/lib/db-collections'
import {readCommercialCollections, saveCommercialCollections} from '@/lib/commercial-collection-store'
import {buildCatalog} from '@/lib/storefront/catalog'
import {slugify, validateCollection, type CollectionInput} from '@/lib/storefront/commercial-collections'

const error = (error: string, status: number) => NextResponse.json({error}, {status})
const conflict = () => error('As coleções mudaram em outra aba. Recarregue antes de tentar novamente.', 409)

async function catalog() {
  const [categoryRows, productRows] = await Promise.all([getCollections(), getProductsWithCollections(false)])
  return {
    categories: categoryRows.map(({slug, name}) => ({slug, name})),
    products: buildCatalog(productRows).map(({id, name, image}) => ({id, name, image})),
  }
}

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req); if (denied) return denied
  try {
    const [{collections, revision}, options] = await Promise.all([readCommercialCollections(), catalog()])
    return NextResponse.json({collections, revision, ...options}, {headers: {'Cache-Control': 'no-store'}})
  } catch (e) {
    console.error('Falha ao carregar coleções:', e)
    return error('Não consegui carregar as coleções. Tente novamente.', 500)
  }
}

async function mutate(req: NextRequest, mode: 'create' | 'edit' | 'delete') {
  const denied = await requireAdmin(req); if (denied) return denied
  let body: Record<string, unknown>
  try {
    const value = await req.json()
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error()
    body = value
  } catch { return error('Dados inválidos.', 400) }

  try {
    const current = await readCommercialCollections()
    if (body.revision !== current.revision) return conflict()
    const previous = current.collections.find(c => c.slug === body.slug)
    if (mode !== 'create' && !previous) return error('Coleção não encontrada.', 404)
    let next = current.collections
    if (mode === 'delete') {
      next = next.filter(c => c !== previous)
    } else {
      let input: CollectionInput
      try { input = validateCollection(body) }
      catch (e) { return error((e as Error).message, 422) }
      const {categories, products} = await catalog()
      const ids = new Set(products.map(p => p.id))
      const slugs = new Set(categories.map(c => c.slug))
      if (input.productIds.some(id => !ids.has(id) && !previous?.productIds.includes(id)) ||
          input.categorySlugs.some(slug => !slugs.has(slug) && !previous?.categorySlugs.includes(slug)))
        return error('Uma categoria ou estampa selecionada não está mais disponível.', 422)
      if (input.active && !input.productIds.some(id => ids.has(id)))
        return error('Selecione ao menos uma estampa disponível para publicar.', 422)
      const slug = previous?.slug ?? slugify(input.title)
      if (mode === 'create' && next.some(c => c.slug === slug)) return error('Já existe uma coleção com esse título.', 409)
      next = [...next.filter(c => c !== previous), {...input, slug}]
    }
    const result = await saveCommercialCollections(current, next)
    return result ? NextResponse.json(result, {status: mode === 'create' ? 201 : 200}) : conflict()
  } catch (e) {
    console.error('Falha ao salvar coleção:', e)
    return error('Não consegui salvar a alteração. Seus dados continuam no formulário.', 500)
  }
}
export const POST = (req: NextRequest) => mutate(req, 'create')
export const PATCH = (req: NextRequest) => mutate(req, 'edit')
export const DELETE = (req: NextRequest) => mutate(req, 'delete')
