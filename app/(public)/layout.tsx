import {getSiteConfig} from '@/lib/db'
import {getCollections} from '@/lib/db-collections'
import PublicShell from '@/components/storefront/PublicShell'
export const dynamic='force-dynamic'
export default async function PublicLayout({children}:{children:React.ReactNode}) {
 const origin='https://www.obicha.com.br';
 const graph={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':origin+'/#marca',name:'Ô bicha!',url:origin,logo:origin+'/Logo_-_O_Bicha.png',description:'Marca brasileira de moda criativa com estampas autorais, cultura pop, humor e diversidade LGBTQIAPN+.',sameAs:['https://www.instagram.com/obicha_camisetas/','https://www.tiktok.com/@obicha_camisetas','https://br.pinterest.com/Obicha_camisetas/']},{'@type':'WebSite','@id':origin+'/#site',url:origin,name:'Ô bicha!',inLanguage:'pt-BR',publisher:{'@id':origin+'/#marca'}}]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replace(/</g,'\\u003c')}}/><PublicShell config={await getSiteConfig()} collections={await getCollections() as unknown as {name:string;slug:string}[]}>{children}</PublicShell></>
}
