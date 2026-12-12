'use client'

import { useEffect, useState } from 'react'
import ZoomableProductImage from '@/components/ZoomableProductImage'
import {displayImage,scenePath} from '@/lib/storefront/scenes'
import type { Variant } from '@/lib/storefront/catalog'
import { loadScript } from './scripts'

type SizeCharts = Record<string, {tables: {label: string; image: string}[]}>

export default function ProductPurchase({name, image, description, variants, initialModel, children}: {
  name: string
  image: string
  description?: string
  variants: Variant[]
  initialModel?: string
  children?: React.ReactNode
}) {
  const [selected, setSelected] = useState(() => Math.max(0, variants.findIndex(option => option.type === initialModel)))
  const [openSizes,setOpenSizes]=useState(false)
  const [charts, setCharts] = useState<SizeCharts>({})
  useEffect(() => {
    let active = true
    if(window.location.hash==='#medidas'){setOpenSizes(true);requestAnimationFrame(()=>document.getElementById('medidas')?.scrollIntoView())}
    loadScript('/obicha-ui/sizes.js').then(() => {
      if (active) setCharts((window as Window & {OBICHA_SIZES?: SizeCharts}).OBICHA_SIZES ?? {})
    }).catch(() => {})
    return () => { active = false }
  }, [])

  const variant = variants[selected]
  const scene = scenePath([variant])
  const [showGarment,setShowGarment]=useState(false)
  const photo = scene && !showGarment ? scene : displayImage(variant.image || image)
  const tables = charts[variant.type]?.tables
  return (
    <div className="product-detail purchase-detail">
      <figure className="purchase-scene">
        <img src={photo} alt={`${name} · ${variant.type}`} width={600} height={750} />
        {scene && <button className="text-link" type="button" onClick={()=>setShowGarment(!showGarment)}>{showGarment?'Ver em uso':'Ver peça inteira'}</button>}
      </figure>
      <div className="purchase-detail-info">
        <h1>{name}</h1>
        {variants.length > 1 ? <label className="purchase-model">
          Modelo
          <select value={selected} onChange={event => {setSelected(Number(event.target.value));setShowGarment(false)}}>
            {variants.map((option, index) => <option key={option.link} value={index}>{option.type}</option>)}
          </select>
        </label> : <p>{variant.type}</p>}
        <div aria-live="polite" className="purchase-detail-price">
          <strong>{variant.price ? 'R$ ' + variant.price.replace(/^\s*R\$\s*/, '') : 'Preço na Reserva Ink'}</strong>
          <span>Até 6x sem juros no cartão</span>
        </div>
        <details id="medidas" open={openSizes} onToggle={e=>setOpenSizes(e.currentTarget.open)} key={variant.link} className="size-guide">
          <summary>Ver medidas</summary>
          {tables?.map(table => <figure key={table.image}>
            <figcaption>{table.label}</figcaption>
            <ZoomableProductImage src={table.image} alt={`Tabela de medidas · ${variant.type} · ${table.label}`} square={false} />
          </figure>)}
          <a href={variant.link} target="_blank" rel="noopener noreferrer">Conferir a tabela na Reserva Ink ↗</a>
        </details>
        <a href={variant.link} target="_blank" rel="noopener noreferrer" className="btn-loja">Comprar na Reserva Ink ↗</a>
        <p>Tamanho, cor e frete são definidos na Reserva Ink.</p>
        {description && <p>{description}</p>}
        {children}
      </div>
    </div>
  )
}
