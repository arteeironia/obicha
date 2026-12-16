import type {Metadata} from 'next'
import Link from 'next/link'
import {getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import {CatalogCards} from '@/components/storefront/CatalogCards'
import DiscoverySchema from '@/components/storefront/DiscoverySchema'
import DiscoveryLinks from '@/components/storefront/DiscoveryLinks'
export const dynamic='force-dynamic'
export const metadata:Metadata={
 title:'Presentes para namorado gay e amigos gays | Ô bicha!',
 description:'Ideias de presentes LGBT para namorado, marido e amigos gays: camisetas autorais, cultura pop, orgulho e humor. Encontre a estampa que combina com quem você ama.',
 alternates:{canonical:'https://www.obicha.com.br/presentes-lgbt'},
 openGraph:{title:'Presentes LGBT para namorado e amigos | Ô bicha!',description:'O boy merece. E você também. Descubra estampas com personalidade.',url:'https://www.obicha.com.br/presentes-lgbt'}
}
export default async function PresentesLGBT(){
 const catalog=buildCatalog(await getProductsWithCollections()).filter(p=>p.slug);
 const products=catalog.filter(p=>p.variants.some(v=>/camiseta|regata|cropped|moletom|hoodie/i.test(v.type))).slice(0,12);
 return <main className="wrap content-page discovery-page">
 <DiscoverySchema name="Presentes LGBT para namorado e amigos" path="/presentes-lgbt" products={products}/>
 <p className="eyebrow">PRESENTE COM PERSONALIDADE</p><h1>Presentes para namorado gay e amigos gays.<br/><em>O boy merece. E você também.</em></h1>
 <p className="discovery-intro">Sem presente genérico, meu amor. A Ô bicha! reúne camisetas e outras peças com estampas autorais, cultura pop, humor queer e orgulho LGBTQIAPN+. Escolha pelo estilo da pessoa, não por um estereótipo.</p>
 <section className="discovery-copy"><h2>O que dar de presente para o namorado ou marido?</h2><p>Uma estampa que lembre uma piada de vocês, uma referência pop que ele adora ou uma peça para celebrar o orgulho. Para aniversário, Dia dos Namorados ou Natal, escolha algo que tenha a cara dele. Para um casal gay, vale combinar referências sem precisar vestir estampas iguais.</p><Link className="button navy" href="/quiz">Descubra a estampa pelo quiz</Link></section>
 <section className="discovery-copy"><h2>Presentes criativos para amigos gays e amigo secreto</h2><p>Do amigo que ama nostalgia ao que vive de memes, há espaço para todos os estilos. Explore as coleções, compare os modelos e escolha uma peça que faça sentido para quem vai receber.</p><Link className="text-link" href="/produtos">Ver todas as estampas</Link></section>
 <section aria-labelledby="gift-products"><h2 id="gift-products">Ideias para presentear</h2><p>Uma seleção de estampas do catálogo atual. Confira os modelos, medidas e preços na página de cada peça.</p><div className="product-grid"><CatalogCards products={products}/></div><Link className="button navy" href="/produtos">Mais ideias de presentes</Link></section>
 <section className="discovery-copy"><h2>Como escolher o tamanho e comprar?</h2><p>Confira a tabela de medidas do modelo escolhido e os prazos de produção e entrega na loja parceira antes de finalizar, especialmente se o presente tem data marcada.</p><Link className="text-link" href="/#modelos">Conheça os modelos</Link></section><DiscoveryLinks/>
 </main>
}
