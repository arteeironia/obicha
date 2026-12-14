'use client'

import { useEffect, useState, type MouseEvent } from 'react'
import type { Design } from '@/lib/storefront/catalog'
import { modelFamilies, modelFamily } from '@/lib/storefront/visibility'
import { scenePath } from '@/lib/storefront/scenes'
import { CatalogCards } from './CatalogCards'

const empty = {search: '', collection: '', filterModel: ''}
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function FilteredCatalog({products,initialFilters}: {products: Design[]; initialFilters: typeof empty}) {
  const [filters, setFilters] = useState(initialFilters)
  const [ready, setReady] = useState(false)
  const collections = [...new Set(products.flatMap(product => product.collections))].sort((a,b) => a.localeCompare(b,'pt-BR'))
  const models = [...new Set(products.flatMap(product => product.variants.map(variant => modelFamily(variant.type))))]
  useEffect(() => {
    setReady(true)
    const query = new URLSearchParams(window.location.search)
    const scroll = Number(query.get('scroll'))
    if (Number.isFinite(scroll) && scroll > 0) {
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({top:scroll,behavior:'instant'})))
      return () => cancelAnimationFrame(frame)
    }
  }, [])

  const matches = products.flatMap(product => {
    if (filters.collection && !product.collections.includes(filters.collection)) return []
    if (!normalize([product.name,...product.collections].join(' ')).includes(normalize(filters.search.trim()))) return []
    if (!filters.filterModel) return [product]
    const variants = product.variants.filter(variant => modelFamily(variant.type) === filters.filterModel)
    return variants.length ? [{...product,variants,scene:scenePath(variants),image:variants.find(variant => variant.image)?.image || product.image}] : []
  })

  function remember(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    const link = event.target.closest<HTMLAnchorElement>('a[href^="/produtos/"]')
    if (!link) return
    const params = new URLSearchParams()
    for (const [key,value] of Object.entries(filters)) if (value) params.set(key,value)
    params.set('scroll',String(Math.round(window.scrollY)))
    const from = '/produtos?' + params
    history.replaceState(history.state,'',from)
    const next = new URL(link.href)
    next.searchParams.set('returnTo',from)
    link.href = next.toString()
  }

  return <>
    <div className="catalog-controls">
      <div className="search-wrap">
        <label className="sr-only" htmlFor="catalog-search">Buscar estampa ou coleção</label>
        <span aria-hidden="true">⌕</span>
        <input id="catalog-search" disabled={!ready} type="search" placeholder="Buscar estampa ou coleção" value={filters.search} maxLength={120} onChange={e=>setFilters({...filters,search:e.target.value})} />
      </div>
      <label className="select-wrap">Modelo<select disabled={!ready} value={filters.filterModel} onChange={e=>setFilters({...filters,filterModel:e.target.value})}>
        <option value="">Todos os modelos</option>
        {models.map(model=><option key={model} value={model}>{modelFamilies[model]}</option>)}
      </select></label>
    </div>
    <div className="collection-chips" role="group" aria-label="Filtrar por coleção">
      {['',...collections].map(collection=><button key={collection} disabled={!ready} aria-pressed={filters.collection===collection} onClick={()=>setFilters({...filters,collection})}>{collection||'Todas as coleções'}</button>)}
    </div>
    <div className="results-row">
      <p aria-live="polite">{matches.length} {matches.length===1?'estampa':'estampas'}</p>
      {Object.values(filters).some(Boolean)&&<button className="clear-button" onClick={()=>setFilters(empty)}>Limpar filtros ×</button>}
    </div>
    {matches.length ? <div className="product-grid" onClick={remember}><CatalogCards products={matches}/></div> : <p>Ih, mana… dessa vez não rolou. Que tal tentar outro filtro?</p>}
  </>
}
