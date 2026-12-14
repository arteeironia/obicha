const verified:Record<string,string>={
  "meeow-ecb5e04a-78e9-4322-b326-42fda4e1312f": "https://gcp-images.majestic.ink.rsvcloud.com/images/product_art/final_image/b59e3f4b38e210f63e7cfc3848b2d00a.webp",
  "o-pensador-bear-rodin-leather-art-colecao-o-bicha": "https://gcp-images.majestic.ink.rsvcloud.com/images/product_art/final_image/9914c261ed4ab94972528ff2dddc380a.webp"
}

async function loadPhoto(src:string){
  const photo=new Image()
  photo.src=src
  await photo.decode()
  return photo.src
}

// A home redesenha os cards ao filtrar. A delegação atende também os cards novos.
export function bindCardGallery(){
  const controller=new AbortController()
  const options={signal:controller.signal}
  async function toggle(frame:HTMLElement){
    const img=frame.querySelector('img'),anchor=frame.querySelector('a')
    if(!img||!anchor||!frame.dataset.other)return
    if(frame.hasAttribute('aria-busy')){
      frame.removeAttribute('aria-busy')
      return
    }
    const previous=img.src
    const showingScene=anchor.classList.contains('in-use')
    const handle=frame.dataset.link?.split('/product/')[1]?.split(/[?#/]/)[0]
    const candidate=frame.dataset.other
    const known=showingScene && handle && Object.hasOwn(verified,handle)?verified[handle]:null
    const direct=known || (!showingScene || candidate.includes('ink.rsvcloud.com/images/') || frame.dataset.checked ? candidate : null)
    const token=Symbol()
    requests.set(frame,token)
    frame.setAttribute('aria-busy','true')
    try{
      let src=direct?await loadPhoto(direct).catch(()=>null):null
      if(!src&&showingScene&&handle){
        const res=await fetch('/api/cores/'+encodeURIComponent(handle),{signal:controller.signal})
        const colors=res.ok?await res.json():[]
        for(const color of colors.slice(0,3)){
          if(color.src===direct)continue
          src=await loadPhoto(color.src).catch(()=>null)
          if(src)break
        }
      }
      if(!frame.isConnected||requests.get(frame)!==token||!frame.hasAttribute('aria-busy')||img.src!==previous)return
      if(!src||src===previous)throw Error()
      img.src=src
      frame.dataset.checked='yes'
      frame.dataset.other=previous
      const worn=anchor.classList.toggle('in-use')
      img.alt=(frame.dataset.name||'')+(worn?' · Em uso':' · Peça inteira')
    }catch{
      if(requests.get(frame)===token&&frame.hasAttribute('aria-busy')){
        frame.dataset.failed='true'
        setTimeout(()=>delete frame.dataset.failed,3000)
      }
    }finally{
      if(requests.get(frame)===token)frame.removeAttribute('aria-busy')
    }
  }
  const requests=new WeakMap<HTMLElement,symbol>()
  let start:Touch|undefined
  document.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:undefined},options)
  document.addEventListener('touchend',e=>{
    const frame=(e.target as Element).closest<HTMLElement>('.look-frame[data-other]')
    const end=e.changedTouches[0]
    if(frame&&start&&Math.abs(end.clientX-start.clientX)>Math.max(40,Math.abs(end.clientY-start.clientY))){
      if(e.cancelable)e.preventDefault()
      toggle(frame)
    }
    start=undefined
  },{...options,passive:false})
  document.addEventListener('click',e=>{
    const frame=(e.target as Element).closest('.look-arrow')?.closest<HTMLElement>('[data-other]')
    if(frame)toggle(frame)
  },options)
  return ()=>controller.abort()
}
