import { NextRequest, NextResponse } from 'next/server'
import {isAdmin,sameOrigin} from '@/lib/admin-access'
import {buildCatalog, type SourceProduct} from '@/lib/storefront/catalog'
import {getProductsWithCollections} from '@/lib/db-collections'
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') || undefined
  const products = searchParams.get('withCollections')==='1' ? (await getProductsWithCollections(false)).filter(p=>!p.catalog_group_id||p.catalog_group_id===p.id) : await getProducts(category)
  if (await isAdmin(request)) return NextResponse.json(products)
  const designs = buildCatalog(products as SourceProduct[])
  const visible = new Map(designs.map(design => [design.id, design]))
  return NextResponse.json((products as SourceProduct[]).flatMap(product => {
    const design = visible.get(product.id)
    if (!design) return []
    const variant = design.variants.find(option => option.link === product.link) ?? design.variants[0]
    return [{ ...product, link: variant.link, price: variant.price, manual_variants: design.variants }]
  }))
}

export async function POST(request: NextRequest) {
  if(!await isAdmin(request))return NextResponse.json({error:'Entre no admin.'},{status:401})
  if(!sameOrigin(request))return NextResponse.json({error:'Origem inválida.'},{status:403})
  const data = await request.json()
  const product = await createProduct(data)
  return NextResponse.json(product, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  if(!await isAdmin(request))return NextResponse.json({error:'Entre no admin.'},{status:401})
  if(!sameOrigin(request))return NextResponse.json({error:'Origem inválida.'},{status:403})
  const { id, ...data } = await request.json()
  const product = await updateProduct(id, data)
  if(!product)return NextResponse.json({error:'Esse cadastro foi atualizado enquanto você editava. Abra o produto novamente para conferir os dados atuais.'},{status:409})
  return NextResponse.json(product)
}

export async function DELETE(request: NextRequest) {
  if(!await isAdmin(request))return NextResponse.json({error:'Entre no admin.'},{status:401})
  if(!sameOrigin(request))return NextResponse.json({error:'Origem inválida.'},{status:403})
  const { id } = await request.json()
  await deleteProduct(id)
  return NextResponse.json({ ok: true })
}
