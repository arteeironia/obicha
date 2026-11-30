import type {Metadata} from 'next'
import Link from 'next/link'
import {getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import {modelFamily} from '@/lib/storefront/visibility'
import {CatalogCards} from '@/components/storefront/CatalogCards'
import DiscoverySchema from '@/components/storefront/DiscoverySchema'
import DiscoveryLinks from '@/components/storefront/DiscoveryLinks'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'Camisetas LGBT — Orgulho, Cultura Pop e Deboche | Ô bicha!',description:'Encontre camisetas LGBT da Ô bicha!: estampas queer, cultura pop e orgulho. Compare os modelos disponíveis e escolha sua peça nas lojas parceiras.',alternates:{canonical:'https://www.obicha.com.br/camisetas-lgbt'},openGraph:{title:'Camisetas LGBT — Ô bicha!',description:'Sua referência, sua estampa, seu jeito de vestir.',url:'https://www.obicha.com.br/camisetas-lgbt'}}
export default async function CamisetasLGBT(){
 const products=buildCatalog(await getProductsWithCollections()).map(p=>({...p,variants:p.variants.filter(v=>['cotton','peruvian','stonewashed','oversized'].includes(modelFamily(v.type)))})).filter(p=>p.variants.length);
 return <main className="wrap content-page discovery-page"><DiscoverySchema name="Camisetas LGBT" path="/camisetas-lgbt" products={products}/><p className="eyebrow">ESTAMPAS COM ORGULHO</p><h1>Camisetas LGBT.<br/><em>A sua história, vestida.</em></h1><p className="discovery-intro">Cultura pop, humor e referências da comunidade LGBTQ+ em camisetas para o cotidiano, a pista e a Parada. A Ô bicha! reúne estampas para quem gosta de se reconhecer no que veste.</p><DiscoveryLinks/><section aria-labelledby="lgbt-products"><h2 id="lgbt-products">Escolha sua estampa</h2><p>{products.length} estampas com camisetas disponíveis. Abra os detalhes para comparar os modelos de cada uma.</p><div className="product-grid"><CatalogCards products={products}/></div></section><section className="discovery-copy"><h2>Qual camiseta combina com você?</h2><p>Algodão, algodão peruano e oversized são opções diferentes de tecido ou modelagem. As versões disponíveis dependem da estampa.</p><p>A foto mostra uma referência. Confira o modelo escolhido, a tabela de medidas e a composição da peça antes de finalizar.</p><Link className="button navy" href="/#modelos">Entender os modelos</Link></section><section className="discovery-copy"><h2>A causa faz parte da marca</h2><p>A Ô bicha! nasceu para dar espaço à diversidade com deboche, amor e resistência. Conheça nosso posicionamento e como funciona o projeto social da marca.</p><Link className="text-link" href="/projeto-social">Conhecer o projeto social</Link></section></main>
}
