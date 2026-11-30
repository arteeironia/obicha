import { Metadata } from 'next'
import {getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import FilteredCatalog from '@/components/storefront/FilteredCatalog'

export const dynamic = 'force-dynamic'



export const metadata: Metadata = {
  title: 'Produtos — Camisetas LGBT, Gay e Queer | Ô bicha!',
  description: 'Todas as estampas da Ô bicha! — camisetas e outras peças, com orgulho, deboche e resistência. Moda LGBT feita no Brasil.',
  alternates: { canonical: 'https://www.obicha.com.br/produtos' },
}

export default async function ProdutosPage({searchParams}: {searchParams: Promise<Record<string,string|string[]|undefined>>}){
 const params=await searchParams;
 const read=(key:string)=>typeof params[key]==='string'?params[key].slice(0,120):'';
 const initialFilters={search:read('search'),collection:read('collection'),filterModel:read('filterModel')};
 const products=buildCatalog(await getProductsWithCollections());
 return <main className="wrap content-page"><p className="eyebrow">CATÁLOGO Ô BICHA!</p><h1>Encontre sua estampa.</h1><p>Escolha o modelo e siga para a loja que produz a peça.</p><FilteredCatalog products={products} initialFilters={initialFilters}/></main>
}
