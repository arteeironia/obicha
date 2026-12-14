export type GarmentColor={name:string;hex:string;src:string}
export function readColors(html:string):GarmentColor[]{
  const raw=html.match(/variant-selection-variants-value="([^"]+)"/)?.[1]
  if(!raw)return []
  const variants=JSON.parse(raw.replaceAll('&quot;','"').replaceAll('&amp;','&'))
  const images=new Map<string,string>()
  for(const item of html.matchAll(/id="carousel-item-(\d+)"[\s\S]*?<img\s[^>]*?\ssrc="(https:\/\/gcp-images\.majestic\.ink\.rsvcloud\.com\/images\/product_art\/final_image\/[\w.-]+)"/g)){
    images.set(item[1],item[2])
  }
  const colors=new Map<string,GarmentColor>()
  const preferred=html.match(/variant-selection-default-model-value="([^"]+)"/)?.[1]
  for(const v of variants){
    const src=images.get(String(v.art_id))
    if(!src || v.available!==true || typeof v.color!=='string'|| !/^[a-f0-9]{6}$/i.test(v.hex_color))continue
    if(!colors.has(v.color)||v.model===preferred)colors.set(v.color,{name:v.color,hex:'#'+v.hex_color,src})
  }
  return [...colors.values()]
}
