import {publicNavigation} from '@/lib/storefront/public-navigation'
import PublicShell from '@/components/storefront/PublicShell'
export const dynamic='force-dynamic'
export default async function PublicLayout({children}:{children:React.ReactNode}) {
 const {config, collections, campaigns} = await publicNavigation();
 return <PublicShell config={config} collections={collections as unknown as {name:string;slug:string}[]} campaigns={campaigns.map(({title,slug})=>({name:title,slug}))}>{children}</PublicShell>
}
