import {NextResponse} from 'next/server'
import {createHash} from 'node:crypto'
import {getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import {parseCatalogPrice} from '@/lib/storefront/catalog-price'
export const dynamic='force-dynamic'
const origin='https://www.obicha.com.br'
function plain(value:unknown){return typeof value==='string'?value.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim():''}
export async function GET(){
 try {
  const source=await getProductsWithCollections(false);
  const descriptions=new Map(source.map(p=>[p.id,plain(p.description)]));
  const products=buildCatalog(source).flatMap(p=>{
   if(!p.slug)return [];
   const page=origin+'/produtos/'+encodeURIComponent(p.slug);
   return p.variants.flatMap(v=>{
    const price=parseCatalogPrice(v.price);
    const image=v.image&&v.image.startsWith('https://')?v.image:p.image;
    if(!price||!image.startsWith('https://'))return [];
    return [{id:p.id+'-'+createHash('sha256').update(v.link).digest('hex').slice(0,16),item_group_id:String(p.id),title:p.name+' — '+v.type,description:descriptions.get(p.id)||p.name+' — '+v.type+' da Ô bicha!',brand:'Ô bicha!',product_type:v.type,collections:p.collections,image_url:image,product_url:page,purchase_url:v.link,price,currency:'BRL'}];
   });
  });
  return NextResponse.json({format:'obicha-public-catalog-v1',language:'pt-BR',currency:'BRL',products},{headers:{'Cache-Control':'public, s-maxage=900, stale-while-revalidate=300'}});
 }catch(error){console.error('public catalog error',error);return NextResponse.json({error:'Catálogo temporariamente indisponível'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
