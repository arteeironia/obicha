'use client'

import { useEffect, useState } from 'react'
import type { Design } from '@/lib/storefront/catalog'
import { cover, imageForSpotlight, type Spotlight, type SpotlightConfig } from '@/lib/storefront/spotlight'
import { collectionPath } from '@/lib/storefront/commercial-collections'

type Config = Pick<SpotlightConfig,'base'|'jobs'>
type Choice = {value:string;name:string}

function bannerAt(config: Config, time: number) {
  return config.jobs.find(job=>job.from<=time && time<job.to)?.banner ?? config.base
}

export function useSpotlight(config: Config, time: number, preview: boolean) {
  const [banner,setBanner]=useState(()=>bannerAt(config,time))
  useEffect(()=>{
    if(preview && window.parent!==window){
      function receive(event: MessageEvent) {
        if(event.origin===location.origin && event.source===window.parent && event.data?.type==='ob-capa') {
          setBanner(event.data.banner)
        }
      }
      window.addEventListener('message',receive)
      window.parent.postMessage({type:'ob-pronta'},location.origin)
      return ()=>window.removeEventListener('message',receive)
    }

    const offset=time-Date.now()
    let timer: ReturnType<typeof setTimeout>
    function update() {
      clearTimeout(timer)
      const now=Date.now()+offset
      setBanner(bannerAt(config,now))
      const next=Math.min(...config.jobs.flatMap(job=>[job.from,job.to]).filter(date=>date>now))
      if(Number.isFinite(next)) timer=setTimeout(update,Math.min(next-now+150,2147400000))
    }
    update()
    document.addEventListener('visibilitychange',update)
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',update)}
  },[config,time,preview])
  return banner
}

export default function SpotlightHero({banner,products,choices}: {banner:Spotlight;products:Design[];choices:Choice[]}) {
  const choice=choices.find(c=>c.value===banner.collection && c.value)
  const href=!choice ? '/produtos' : choice.value.startsWith('campanha:')
    ? collectionPath(choice.value.slice('campanha:'.length))
    : '/produtos?collection='+encodeURIComponent(choice.value)
  const title=banner.title.trim() || choice?.name || 'Ô bicha!'
  const image=imageForSpotlight(banner.image,products)
  const product=products.find(p=>p.id===banner.image)
  const original=image===cover && banner.image==='sereios'
  const cut=original && banner.x===50 && banner.y===0 ? undefined : {objectPosition:banner.x+'% '+banner.y+'%'}
  return <section className={'spot-hero'+(original?' spot-sereios':'')+(banner.full?' spot-full':'')} id="inicio" aria-label={choice?.name || 'Destaque da vitrine'}>
    <a className="spot-art" href={href} tabIndex={banner.full?0:-1} aria-hidden={banner.full?undefined:true} aria-label={banner.full?banner.button || 'Ver coleção':undefined}>
      <img src={image} alt={banner.full ? title : original ? 'Duas pessoas vestem as camisetas Sereios à beira-mar' : product?.name || ''} style={cut} fetchPriority="high" />
    </a>
    {banner.full ? <h1 className="sr-only">{title}</h1> : <div className="spot-inner">
      <div className="spot-copy">
        <p className="spot-label">{original ? '★ Coleção Sereios ★' : choice ? '★ '+choice.name+' ★' : '★ Ô bicha! ★'}</p>
        <h1>{title.split(/\n+/).filter(line=>line.trim()).map((line,i)=><span key={i}>{line}</span>)}</h1>
        {banner.phrase.trim() && <p className="spot-phrase">{banner.phrase}</p>}
        <a className="button navy" href={href}>{banner.button || 'Ver coleção'}</a>
      </div>
    </div>}
  </section>
}
