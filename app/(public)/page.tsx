import {publicNavigation} from '@/lib/storefront/public-navigation'
import {publicSnapshot} from '@/lib/storefront/public-snapshot'
import {getBlogPosts,getHighlights,getSocialPosts,getPinterestPins} from '@/lib/db'
import {getProductsWithCollections,scheduleReservaSync} from '@/lib/db-collections'
import {buildCatalog,type SourceProduct} from '@/lib/storefront/catalog'
import {readHome} from '@/lib/homepage-store'
import {resolveContent} from '@/lib/storefront/content'
import {isAdmin} from '@/lib/admin-access'
import {redirect} from 'next/navigation'
import { collectionChoice, defaultSpotlight, fixSpotlight } from '@/lib/storefront/spotlight'
import Vitrine from '@/components/storefront/Vitrine'
import Reviews from '@/components/reviews/Reviews'
import {readReviews} from '@/lib/reviews-store'
export const dynamic='force-dynamic'
export async function generateMetadata({searchParams}:{searchParams:Promise<{preview?:string;rascunho?:string}>}) {
 return (await searchParams).preview==='1'?{robots:{index:false,follow:false}}:{};
}
async function loadHome(draft:boolean) {
 const [source,posts,highlights,social,pins,{state:reviewState}]=await Promise.all([
   getProductsWithCollections(false),getBlogPosts(),getHighlights(true),getSocialPosts(),getPinterestPins(),readReviews()
 ]);
 const products=buildCatalog(source as SourceProduct[]);
 if(!products.length)return null;
 const {state}=await readHome(products);
 const reviews=reviewState.enabled?reviewState.reviews.filter(r=>!reviewState.hiddenIds.includes(r.id)):[];
 return {products,posts,highlights,social,pins,reviews,spotlight:state.spotlight,content:draft?state.draft:state.published};
}
const publicHome=publicSnapshot(()=>loadHome(false), value=>value!==null);

export default async function Home({searchParams}:{searchParams:Promise<{preview?:string;rascunho?:string}>}) {
 const params=await searchParams;
 const preview=params.preview==='1';
 const editable=preview&&params.rascunho==='1';
 if(preview&&!await isAdmin())redirect('/admin/login');
 if(!preview)scheduleReservaSync();
 const [home,{config,campaigns:collections}]=await Promise.all([preview?loadHome(true):publicHome(),publicNavigation()]);
 if(!home)return <main className="wrap content-page"><h1>Nossa vitrine está sendo preparada.</h1><p>Confira as novidades nas redes da Ô bicha!.</p></main>;
 const {products,posts,highlights,social,pins,reviews}=home;
 const time=Date.now();
 const {base,jobs}=fixSpotlight(home.spotlight??defaultSpotlight(products,collections),products,collections);
 const spotlight={base,jobs:jobs.filter(job=>job.to>time)};
 return <><Vitrine spotlight={spotlight} time={time} editable={editable} choices={collectionChoice(collections,products).map(({value,name})=>({value,name}))} collections={collections.filter(c=>c.featured)} products={products} content={resolveContent(home.content,products,preview)} posts={posts} highlights={highlights} social={social} pins={pins} config={config} reviews={reviews}/><Reviews/></>;
}

