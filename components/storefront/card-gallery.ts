// A home redesenha os cards ao filtrar. A delegação atende também os cards novos.
export function bindCardGallery(){
  const controller=new AbortController()
  const options={signal:controller.signal}
  function toggle(frame:HTMLElement){
    const img=frame.querySelector('img'),anchor=frame.querySelector('a')
    if(!img||!anchor||!frame.dataset.other)return
    const previous=img.src
    img.src=frame.dataset.other
    frame.dataset.other=previous
    const worn=anchor.classList.toggle('in-use')
    img.alt=(frame.dataset.name||'')+(worn?' · Em uso':' · Peça inteira')
  }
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
