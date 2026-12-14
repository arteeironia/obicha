'use client'
import type {CommercialCollection} from '@/lib/storefront/commercial-collections'
import {shareProduct} from '@/lib/share-product'
import {useEffect,useRef,useState} from 'react'
import {supplier,type Design} from '@/lib/storefront/catalog'
import type {ReservaReview} from '@/lib/reserva-reviews'
import type {HomeContent} from '@/lib/storefront/content'
import SpotlightHero,{ useSpotlight } from './SpotlightHero'
import type { SpotlightConfig } from '@/lib/storefront/spotlight'
import HomeLayout from './HomeLayout'
import {loadScript} from './scripts'
import {socialDefaults,socialUrl} from './PublicShell'
function safeLink(value:string|null){try{return value&&new URL(value).protocol==='https:'?value:undefined}catch{return undefined}}
function cleanPrice(value:unknown){const text=String(value??'').trim();return text && !/^R\$\s*$/.test(text) ? text : null}
export default function Vitrine({spotlight,time,editable,choices,collections,products,content,posts,highlights,social,pins,config,reviews}:{spotlight:Pick<SpotlightConfig,'base'|'jobs'>;time:number;editable:boolean;choices:{value:string;name:string}[];collections?:CommercialCollection[];products:Design[];content:HomeContent&{preview?:boolean};posts:any[];highlights:any[];social:any[];pins:any[];config:Record<string,string>;reviews:ReservaReview[]}){
 const banner=useSpotlight(spotlight,time,editable);
 const showSpotlight=!content.preview||editable;
 const currentOrder=useRef<number[]>(banner.products);
 useEffect(()=>{
  currentOrder.current=banner.products;
  document.dispatchEvent(new CustomEvent('obicha:spotlight',{detail:banner.products}));
 },[banner.products]);
 const root=useRef<HTMLDivElement>(null);const [error,setError]=useState('');
 useEffect(()=>{let cancelled=false,dispose:(()=>void)|undefined;
 (async()=>{await loadScript('/obicha-ui/logic.js');await loadScript('/obicha-ui/sizes.js');await loadScript('/obicha-ui/campaigns.js?v=dez26');await loadScript('/obicha-ui/vitrine.js?v=copy-dez14');if(cancelled)return;(window as any).ObichaShare=shareProduct;
 for(const a of root.current?.querySelectorAll<HTMLAnchorElement>('a[href]')||[]){for(const [key,url] of Object.entries(socialDefaults))if(a.href===url)a.href=socialUrl(config,key)}
 const latest=posts[0];if(latest&&root.current){const block=root.current.querySelector('.blog-feature');if(block){block.querySelector('h3')!.textContent=latest.title;block.querySelector('.article-date')!.textContent=new Date(latest.created_at).toLocaleDateString('pt-BR');const a=block.querySelector<HTMLAnchorElement>('a.button')!;a.href='/blog/'+encodeURIComponent(latest.slug);a.removeAttribute('target');}}
 dispose=window.mountObichaVitrine({collections,products,content,reviews,spotlight:showSpotlight?currentOrder.current:undefined});})().catch(()=>{if(!cancelled)setError('A vitrine não carregou. Recarregue a página para escolher seu modelo.');});
 return()=>{cancelled=true;dispose?.();};},[products,content,posts,config,reviews,showSpotlight]);
 return <>{content.preview&&<div className="review-bar">PRÉVIA DO RASCUNHO · NADA FOI PUBLICADO</div>}{error&&<p role="alert" className="wrap">{error}</p>}<div ref={root}><HomeLayout commercial={collections} products={products} content={content} featured={showSpotlight?banner.products:undefined} spotlight={showSpotlight?<SpotlightHero banner={banner} products={products} choices={choices}/>:undefined}/></div>
 <noscript><div className="wrap content-page"><h2>Escolha sua estampa</h2><p>Ative o JavaScript para comparar modelos e consultar medidas. Links diretos das opções:</p>{products.map(p=><details key={p.id}><summary>{p.name}</summary>{p.variants.map(v=><p key={v.link}><a href={v.link} rel="noopener noreferrer">{v.type} — Reserva Ink</a></p>)}</details>)}</div></noscript>
 {highlights.length>0&&<section className="wrap content-page legacy-highlights" aria-labelledby="legacy-highlights-title"><div className="legacy-section-heading"><p className="eyebrow">DESTAQUES DO ADMIN</p><h2 id="legacy-highlights-title">Mais coisas para vestir.</h2></div><div className="featured-grid">{highlights.filter(h=>(!h.expires_at||Date.parse(h.expires_at)>Date.now())&&h.title&&supplier(h.link)!=='penca').map(h=>{const image=h.images?.[0]?.image_url;const original=cleanPrice(h.original_price);const promo=cleanPrice(h.promo_price);return <article key={h.id} className="legacy-highlight-card"><a href={safeLink(h.link)||'/#vitrine'}>{image&&<img src={image} alt={h.title} loading="lazy"/>}<div className="legacy-highlight-copy"><h3>{h.title}</h3>{(original||promo)&&<p className="legacy-highlight-price">{original&&promo&&<del>{original}</del>}<strong>{promo||original}</strong></p>}<span>Ver destaque <span aria-hidden="true">↗</span></span></div></a></article>})}</div></section>}</>
}

