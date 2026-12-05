'use client'

import {useEffect, useState, type FormEvent} from 'react'
import {COLLECTION_COVER, collectionPath, fold, type CollectionInput, type CommercialCollection} from '@/lib/storefront/commercial-collections'

type Category = {name: string; slug: string}
type Product = {id: number; name: string; image: string}
type StoreState = {collections: CommercialCollection[]; revision: number}
const API = '/api/admin/commercial-collections'
const empty = (position = 0): CollectionInput => ({title:'', description:'', image_url:'', focus:50, position, active:false, featured:true, categorySlugs:[], productIds:[]})
const toggle = <T,>(items:T[], item:T) => items.includes(item) ? items.filter(i => i !== item) : [...items, item]
const inputClass = 'w-full rounded border border-current bg-transparent p-2'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {...init, cache: 'no-store'})
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error || 'Não consegui concluir. Tente novamente.')
  return data as T
}

export default function AdminCollections() {
  const [state, setState] = useState<StoreState | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState<CollectionInput | null>(null)
  const [slug, setSlug] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await request<StoreState & {categories:Category[];products:Product[]}>(API)
      setState({collections:data.collections, revision:data.revision})
      setCategories(data.categories)
      setProducts(data.products)
    } catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => {void load()}, [])

  function open(collection?: CommercialCollection) {
    setSlug(collection?.slug ?? null)
    setForm(collection ?? empty((state?.collections.at(-1)?.position ?? -1) + 1))
    setError('')
    setQuery('')
  }

  function update<K extends keyof CollectionInput>(key: K, value: CollectionInput[K]) {
    setForm(f => f && {...f, [key]: value})
  }

  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      const {url} = await request<{url:string}>('/api/upload', {method:'POST', body})
      update('image_url', url)
    } catch (e) { setError((e as Error).message) }
    finally { setUploading(false) }
  }

  async function mutate(method: string, input: object) {
    if (!state) return
    return request<StoreState>(API, {method, headers:{'Content-Type':'application/json'}, body:JSON.stringify({...input, revision:state.revision})})
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!form || busy || uploading) return
    setBusy(true); setError('')
    try {
      const result = await mutate(slug ? 'PATCH' : 'POST', {...form, slug})
      if (result) {setState(result); setForm(null)}
    } catch (e) {setError((e as Error).message)}
    finally {setBusy(false)}
  }

  async function remove(collection: CommercialCollection) {
    if (!confirm('Remover esta coleção? As estampas e categorias não serão alteradas.')) return
    setBusy(true); setError('')
    try {
      const result = await mutate('DELETE', {slug:collection.slug})
      if (result) setState(result)
    } catch(e) {setError((e as Error).message)}
    finally {setBusy(false)}
  }

  const matches = products.filter(p => fold(p.name).includes(fold(query.trim())))
  return <section className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
    <h1 className="font-playfair text-3xl font-bold" style={{color:'var(--gold)'}}>Coleções em Destaque</h1>
    <p>Monte coleções com estampas do catálogo. As categorias atuais não mudam.</p>
    {!form && error && <p role="alert" className="rounded border border-current p-3">{error}</p>}
    {loading ? <p>Carregando…</p> : !state ? <button onClick={load}>Tentar novamente</button> : !form ? <>
      <button className="rounded border border-current px-4 py-2" onClick={() => open()} disabled={busy}>+ Nova coleção</button>
      {!state.collections.length && <p>Nenhuma coleção cadastrada.</p>}
      {state.collections.map(c => <article key={c.slug} className="flex flex-wrap items-center justify-between gap-3 rounded border border-current p-4">
        <div><h2 className="font-bold">{c.title}</h2><p>{c.active ? 'Publicada' : 'Oculta'} · {c.productIds.length} estampas · Posição {c.position}</p></div>
        <div className="flex flex-wrap gap-3">
          {c.active && <a href={collectionPath(c.slug)} target="_blank" rel="noreferrer">Abrir na loja ↗</a>}
          <button onClick={() => open(c)} disabled={busy}>Editar</button>
          <button onClick={() => remove(c)} disabled={busy}>Remover</button>
        </div>
      </article>)}
    </> : <form onSubmit={save} className="space-y-4 rounded border border-current p-4">
      <h2 className="text-xl font-bold">{slug ? 'Editar coleção' : 'Nova coleção'}</h2>
      <label className="block">Título<input required maxLength={100} className={inputClass} value={form.title} onChange={e => update('title',e.target.value)}/></label>
      <label className="block">Descrição<textarea maxLength={700} className={inputClass} value={form.description} onChange={e => update('description',e.target.value)}/></label>
      <fieldset className="space-y-2">
        <legend>Capa da coleção (prévia 16:9)</legend>
        <input type="file" aria-label="Enviar capa" accept="image/jpeg,image/png,image/webp" disabled={busy || uploading} onChange={e => {const file=e.target.files?.[0]; if(file) void upload(file); e.target.value=''}}/>
        {form.image_url && <>
          <img src={form.image_url} alt="Prévia da capa" style={{...COLLECTION_COVER, objectPosition:'50% '+form.focus+'%'}}/>
          <label className="block">Enquadramento vertical <input className="w-full" type="range" min={0} max={100} value={form.focus} onChange={e => update('focus',Number(e.target.value))}/></label>
          <button type="button" onClick={() => update('image_url','')} disabled={busy || uploading}>Remover capa</button>
        </>}
      </fieldset>
      <fieldset>
        <legend>Categorias onde a coleção aparece</legend>
        <div className="flex flex-wrap gap-3">{categories.map(c => <label key={c.slug}><input type="checkbox" checked={form.categorySlugs.includes(c.slug)} onChange={() => update('categorySlugs',toggle(form.categorySlugs,c.slug))}/> {c.name}</label>)}</div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend>Estampas da coleção ({form.productIds.length} selecionadas)</legend>
        <label className="block">Buscar estampa<input type="search" className={inputClass} placeholder="Ex.: Sereio Vintage" value={query} onChange={e => setQuery(e.target.value)}/></label>
        {form.productIds.length > 0 && <div className="flex flex-wrap gap-2" aria-label="Estampas selecionadas">
          {form.productIds.map(id => <button key={id} type="button" className="rounded border border-current px-2 py-1" onClick={() => update('productIds',toggle(form.productIds,id))} aria-label={'Remover '+(products.find(p => p.id === id)?.name ?? 'estampa '+id)}>{products.find(p => p.id === id)?.name ?? 'Estampa indisponível'} ×</button>)}
        </div>}
        <div className="grid max-h-72 gap-1 overflow-auto sm:grid-cols-2">
          {matches.map(p => <label key={p.id} className="flex items-center gap-2 p-1">
            <input type="checkbox" checked={form.productIds.includes(p.id)} onChange={() => update('productIds',toggle(form.productIds,p.id))}/>
            <img src={p.image} alt="" width={36} height={36} loading="lazy" className="h-9 w-9 object-cover"/> {p.name}
          </label>)}
          {matches.length === 0 && <p>Nenhuma estampa encontrada.</p>}
        </div>
      </fieldset>
      <label className="block">Posição na vitrine<input required type="number" min={0} max={9999} className={inputClass} value={form.position} onChange={e => update('position',Number(e.target.value))}/></label>
      <label className="block"><input type="checkbox" checked={form.active} onChange={e => update('active',e.target.checked)}/> Publicar a página da coleção</label>
      <label className="block"><input type="checkbox" checked={form.featured} onChange={e => update('featured',e.target.checked)}/> Destacar na página inicial quando publicada</label>
      {error && <p role="alert" className="rounded border border-current p-3">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => {setForm(null);setError('')}} disabled={busy || uploading}>Cancelar</button>
        <button className="rounded border border-current px-4 py-2" disabled={busy || uploading} type="submit">{uploading ? 'Enviando capa…' : busy ? 'Salvando…' : 'Salvar coleção'}</button>
      </div>
    </form>}
  </section>
}
