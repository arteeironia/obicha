'use client'
import {useEffect,useRef,useState} from 'react'
import type {GarmentColor} from '@/lib/storefront/reserva-colors'

export default function ColorGallery({link,scene,garment,name}:{link:string;scene?:string;garment:string;name:string}){
  const [colors,setColors]=useState<GarmentColor[]>([])
  const [index,setIndex]=useState(0)
  const start=useRef<React.Touch|null>(null)
  useEffect(()=>{
    const handle=link.split('/product/')[1]?.split(/[?#/]/)[0]
    if(!handle)return
    const controller=new AbortController()
    fetch('/api/cores/'+encodeURIComponent(handle),{signal:controller.signal})
      .then(r=>r.ok?r.json():[]).then(data=>{if(!controller.signal.aborted&&Array.isArray(data))setColors(data)})
      .catch(()=>{})
    return ()=>controller.abort()
  },[link])
  const offset=scene?1:0
  const slides=[...(scene?[{src:scene,name:'Em uso'}]:[]),...(colors.length?colors:[{src:garment,name:'Peça inteira'}])]
  const current=slides[index]||slides[0]
  function move(step:number){setIndex(i=>(i+step+slides.length)%slides.length)}
  return <figure className="purchase-scene color-gallery">
    <div className="look-frame" onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}}
      onTouchEnd={e=>{
        const from=start.current,to=e.changedTouches[0]
        start.current=null
        if(from && Math.abs(to.clientX-from.clientX)>Math.max(40,Math.abs(to.clientY-from.clientY)))move(to.clientX<from.clientX?1:-1)
      }}>
      <img src={current.src} alt={name+' · '+current.name} width={600} height={750}
        onError={()=>{if(colors.length){setColors([]);setIndex(offset)}}}/>
      {slides.length>1&&[-1,1].map(step=><button key={step} className="look-arrow" type="button" aria-label={step<0?'Imagem anterior':'Próxima imagem'} onClick={()=>move(step)}>{step<0?'‹':'›'}</button>)}
    </div>
    <figcaption aria-live="polite">{current.name} · {index+1} de {slides.length}</figcaption>
    {colors.length>0&&<div className="look-palette">
      <strong>{colors.length===1?'1 cor':colors.length+' cores'}</strong>
      {colors.map((c,i)=><button key={c.name} type="button" title={c.name} aria-label={'Ver cor '+c.name} aria-pressed={index===i+offset} onClick={()=>setIndex(i+offset)}><span style={{backgroundColor:c.hex}}/></button>)}
    </div>}
    {colors.length>0&&<small>Escolha a cor e confirme a disponibilidade do seu tamanho na Reserva Ink.</small>}
  </figure>
}
