import type { Design } from './catalog'
import { displayImage } from './scenes'
import type { CommercialCollection } from './commercial-collections'

export interface Spotlight {
  collection: string
  title: string
  phrase: string
  button: string
  image: number | string
  x: number
  y: number
  full: boolean
  products: number[]
}
export interface ScheduledSpotlight {
  id: string
  from: number
  to: number
  banner: Spotlight
}
export interface SpotlightConfig {
  base: Spotlight
  jobs: ScheduledSpotlight[]
  draft: null | {id: string; timed: boolean; from: number | null; to: number | null; banner: Spotlight}
}

export const cover = '/obicha-ui/sereios.webp'

export function defaultSpotlight(products: Design[], collections: CommercialCollection[]): SpotlightConfig {
  const sereios = collections.find(c => c.slug === 'sereios' || /^sereios$/i.test(c.title))
  const category = [...new Set(products.flatMap(p => p.collections))].find(c => /^sereios$/i.test(c))
  const featured = [210,188,142,205].flatMap(id => {
    const product = products.find(p => p.id === id || p.aliases.includes(id))
    return product ? [product.id] : []
  })
  return {
    base: {
      collection: sereios ? 'campanha:' + sereios.slug : category ?? '',
      title: 'Caiu na rede,\né peixe!', phrase: '', button: sereios || category ? 'Ver coleção' : 'Ver catálogo',
      image: 'sereios', x: 50, y: 0, full: false,
      products: [...new Set([...featured,...products.map(p => p.id)])].slice(0,4)
    },
    jobs: [], draft: null
  }
}

export function collectionChoice(collections: CommercialCollection[], products: Design[]) {
  return [
    { value: '', name: 'Todas as estampas', ids: products.map(p => p.id) },
    ...collections.map(c => ({
      value: 'campanha:' + c.slug, name: c.title,
      ids: products.filter(p => [p.id, ...p.aliases].some(id => c.productIds.includes(id))).map(p => p.id)
    })),
    ...[...new Set(products.flatMap(p => p.collections))].sort((a,b) => a.localeCompare(b,'pt-BR')).map(name => ({
      value: name, name, ids: products.filter(p => p.collections.includes(name)).map(p => p.id)
    })).filter(c => !collections.some(x => x.title.toLowerCase() === c.name.toLowerCase()))
  ]
}

export function imageForSpotlight(value: Spotlight['image'], products: Design[]) {
  if(value === 'sereios') return cover
  if(typeof value === 'string' && imageAllowed(value)) return value
  const p = products.find(p => p.id === value)
  return p ? p.scene || displayImage(p.image) : cover
}

function imageAllowed(url: string) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com' &&
      !parsed.username && !parsed.password && parsed.pathname.includes('/image/upload/')
  } catch { return false }
}

function str(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function time(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 4102444800000
}

export function parseSpotlight(input: unknown, products: Design[], collections: CommercialCollection[]): SpotlightConfig {
  const ids = new Set(products.map(p => p.id))
  const choices = new Set(collectionChoice(collections,products).map(c=>c.value))
  function readBanner(b: unknown, publishing: boolean): Spotlight {
    if (!record(b) || !str(b.title,50) || !str(b.phrase,90) || !str(b.button,29) ||
        !str(b.collection,200) || !choices.has(b.collection) || typeof b.full !== 'boolean' ||
        !time(b.x) || b.x > 100 || !time(b.y) || b.y > 100 ||
        !(b.image === 'sereios' || (typeof b.image === 'number' && ids.has(b.image)) || (str(b.image,2000) && imageAllowed(b.image))) ||
        !Array.isArray(b.products) || b.products.length > 4 || new Set(b.products).size !== b.products.length ||
        b.products.some(id => !ids.has(id)) || (publishing && (!b.title.trim() || !b.button.trim()))) {
      throw new Error('Confira a coleção, os textos e as camisetas da campanha.')
    }
    return {collection:b.collection,title:b.title,phrase:b.phrase,button:b.button,image:b.image,x:b.x,y:b.y,full:b.full,products:b.products}
  }
  if (!record(input) || !Array.isArray(input.jobs) || input.jobs.length > 60) throw new Error('Agenda inválida.')
  const uu = /^[a-f0-9-]{36}$/i
  const jobs: ScheduledSpotlight[] = input.jobs.map(j => {
    if (!record(j) || !str(j.id,36) || !uu.test(j.id) || !time(j.from) || !time(j.to) || j.to <= j.from) {
      throw new Error('Confira o início e o fim da campanha.')
    }
    return {id:j.id,from:j.from,to:j.to,banner:readBanner(j.banner,true)}
  }).sort((a,b)=>a.from-b.from)
  if (new Set(jobs.map(j=>j.id)).size !== jobs.length || jobs.some((job,i)=>i>0 && jobs[i-1].to>job.from)) {
    throw new Error('Já existe uma campanha nesse período.')
  }
  let draft: SpotlightConfig['draft'] = null
  if (input.draft !== null) {
    const d = input.draft
    if (!record(d) || !str(d.id,36) || (d.id !== '' && !uu.test(d.id)) || typeof d.timed !== 'boolean' ||
        !(d.from === null || time(d.from)) || !(d.to === null || time(d.to))) throw new Error('Rascunho inválido.')
    draft = {id:d.id,timed:d.timed,from:d.from,to:d.to,banner:readBanner(d.banner,false)}
  }
  return {base:readBanner(input.base,true),jobs,draft}
}

export function fixSpotlight(config: SpotlightConfig, products: Design[], collections: CommercialCollection[]) {
  const choices = new Set(collectionChoice(collections,products).map(c=>c.value))
  const ids = new Set(products.map(p=>p.id))
  function fix(banner: Spotlight): Spotlight {
    const promoted=collections.find(c=>c.title.toLowerCase()===banner.collection.toLowerCase())
    return {
      ...banner,
      collection: promoted ? 'campanha:'+promoted.slug : choices.has(banner.collection) ? banner.collection : '',
      products: banner.products.filter(id=>ids.has(id)),
      image: typeof banner.image==='number' && !ids.has(banner.image) ? 'sereios' : banner.image
    }
  }
  return {base:fix(config.base),jobs:config.jobs.map(j=>({...j,banner:fix(j.banner)})),draft:config.draft?{...config.draft,banner:fix(config.draft.banner)}:null}
}
