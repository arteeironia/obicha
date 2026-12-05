import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {cache} from 'react'
import {publicCommercialCollections} from '@/lib/commercial-collection-store'
import {getCollections, getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import {collectionPath, collectionProducts} from '@/lib/storefront/commercial-collections'
import DiscoverySchema from '@/components/storefront/DiscoverySchema'
import {CatalogCards} from '@/components/storefront/CatalogCards'
import {CollectionCover} from '@/components/storefront/CommercialCollections'

export const dynamic = 'force-dynamic'
const getCollection = cache(async (slug: string) => (await publicCommercialCollections()).find(c => c.slug === slug))
type Props = {params: Promise<{slug:string}>}
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const collection = await getCollection((await params).slug)
  if (!collection) return {}
  return {
    title: collection.title + ' | Ô bicha!',
    description: collection.description || 'Conheça as estampas desta coleção da Ô bicha!',
    alternates: {canonical:'https://www.obicha.com.br'+collectionPath(collection.slug)},
  }
}

export default async function CampaignPage({params}: Props) {
  const collection = await getCollection((await params).slug)
  if (!collection) notFound()
  const [source, categoryRows] = await Promise.all([getProductsWithCollections(), getCollections()])
  const products = collectionProducts(collection, buildCatalog(source))
  const categories = categoryRows.filter(c => collection.categorySlugs.includes(c.slug))
  return <main className="wrap content-page">
    <DiscoverySchema name={collection.title} path={collectionPath(collection.slug)} products={products}/>
    <p className="eyebrow">COLEÇÕES Ô BICHA!</p>
    <h1>{collection.title}</h1>
    {collection.description && <p>{collection.description}</p>}
    <CollectionCover collection={collection}/>
    {!!categories.length && <nav className="collection-chips" aria-label="Categorias da coleção">
      {categories.map(c => <Link key={c.slug} href={'/colecao/'+encodeURIComponent(c.slug)}>{c.name}</Link>)}
    </nav>}
    <p>{products.length ? products.length+' '+(products.length === 1 ? 'estampa disponível' : 'estampas disponíveis') : 'Nenhuma estampa disponível nesta coleção no momento.'}</p>
    <div className="product-grid"><CatalogCards products={products}/></div>
    <Link href="/#vitrine" className="button navy">Ver todas as estampas</Link>
  </main>
}
