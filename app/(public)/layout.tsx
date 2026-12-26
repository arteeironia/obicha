import {getSiteConfig} from '@/lib/db'
import {getCollections} from '@/lib/db-collections'
import {publicCommercialCollections} from '@/lib/commercial-collection-store'
import PublicShell from '@/components/storefront/PublicShell'
export const dynamic='force-dynamic'
export default async function PublicLayout({children}:{children:React.ReactNode}) {
 const [config, collections, campaigns] = await Promise.all([getSiteConfig(), getCollections(), publicCommercialCollections()]);
 return <PublicShell config={config} collections={collections as unknown as {name:string;slug:string}[]} campaigns={campaigns.map(({title,slug})=>({name:title,slug}))}>{children}</PublicShell>
}
