import type { Design } from './catalog'
import paths from './scene-handles.json'
import otherHandles from './quiz-handles.json'

const scenes = paths as Record<string, number>
const other = otherHandles as Record<string,number>
const editorialCollections: [string,number[]][] = [
  ['Sereios',[207,208,209,210,211,212,213,214,215]],
  ['Divas do Universo',[101,102,103,111,112,216,217,218,219]],
  ['País das Maravilhas',[220,221,222,223,224,225,226,227,228]],
  ['Quem Me Guarda',[229,230,231,232,233,234,235,236,237,238,239,240,241,242]],
]

function handleFor(link: string) {
  return link.split('/product/')[1]?.split(/[?#/]/)[0]
}

export function editorialId(link: string) {
  const handle=handleFor(link)
  return handle ? scenes[handle] ?? other[handle] : undefined
}

export function editorialLabels(variants: Design['variants']) {
  const ids=new Set(variants.map(v=>editorialId(v.link)))
  return editorialCollections.filter(([,members])=>members.some(id=>ids.has(id))).map(([name])=>name)
}

export function sceneId(link: string) {
  const handle = handleFor(link)
  return handle ? scenes[handle] : undefined
}

const revisions: Record<number,string> = {
  44:'b03e88', 57:'fe581e', 157:'f540ad', 160:'565204', 163:'53664a', 208:'banho', 227:'2da914',
}

export function sceneUrl(id: number) {
  const revision = revisions[id]
  return '/obicha-ui/looks/' + id + '.webp' + (revision ? '?v=' + revision : '')
}

export function scenePath(variants: Pick<Design, 'variants'>['variants']) {
  for (const variant of variants) {
    const id = sceneId(variant.link)
    if (id) return sceneUrl(id)
  }
}

export function displayImage(source: string) {
  try {
    const url = new URL(source)
    if (url.hostname === 'res.cloudinary.com' && url.pathname.includes('/image/upload/')) {
      url.pathname = url.pathname.replace('/image/upload/', '/image/upload/c_limit,w_680,h_800,q_auto,f_auto/')
      return url.toString()
    }
  } catch {}
  return source
}
