import { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/admin-access'
import { getProductsWithCollections } from '@/lib/db-collections'
import { publicCommercialCollections } from '@/lib/commercial-collection-store'
import { readHome, writeSpotlight } from '@/lib/homepage-store'
import { buildCatalog } from '@/lib/storefront/catalog'
import { collectionChoice, defaultSpotlight, fixSpotlight, parseSpotlight } from '@/lib/storefront/spotlight'
import { displayImage } from '@/lib/storefront/scenes'

export const dynamic = 'force-dynamic'

function reply(data: object, status = 200) {
  return Response.json({...data, time:Date.now()}, {status,headers:{'Cache-Control':'private, no-store'}})
}

async function load() {
  const [rows,collections]=await Promise.all([getProductsWithCollections(false),publicCommercialCollections()])
  const products=buildCatalog(rows)
  const previous=await readHome(products)
  const original=defaultSpotlight(products,collections)
  return {products,collections,previous,original}
}

export async function GET(request: NextRequest) {
  const denied=await requireAdmin(request)
  if(denied) return denied
  try {
    const {products,collections,previous,original}=await load()
    return reply({
      rev:previous.state.revision,
      config:fixSpotlight(previous.state.spotlight ?? original,products,collections),
      original:original.base,
      choices:collectionChoice(collections,products),
      products:products.map(p=>({id:p.id,name:p.name,look:!!p.scene,image:p.scene || displayImage(p.image)}))
    })
  } catch {
    return reply({error:'Não foi possível carregar o gerenciador de vitrine.'},500)
  }
}

export async function PUT(request: NextRequest) {
  const denied=await requireAdmin(request)
  if(denied) return denied
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({error:'Dados inválidos.'},400)
  const raw=await request.text()
  if(Buffer.byteLength(raw)>150000) return reply({error:'Conteúdo muito grande.'},413)
  let input
  try { input=JSON.parse(raw) } catch { return reply({error:'Dados inválidos.'},400) }
  if(!input || !Number.isSafeInteger(input.rev) || input.rev<0) return reply({error:'Revisão inválida.'},400)
  try {
    const {products,collections,previous}=await load()
    const conflict=()=>reply({error:'Outra edição foi salva. Recarregue o painel antes de continuar.'},409)
    if(previous.state.revision!==input.rev) return conflict()
    let config
    try { config=parseSpotlight(input.config,products,collections) }
    catch (error) { return reply({error:(error as Error).message},422) }
    const state=await writeSpotlight(previous,config)
    return state ? reply({rev:state.revision}) : conflict()
  } catch {
    return reply({error:'Não foi possível salvar a campanha. Tente novamente.'},500)
  }
}
