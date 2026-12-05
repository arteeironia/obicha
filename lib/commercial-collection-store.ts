import postgres from 'postgres'
import {orderCollections, type CommercialCollection} from './storefront/commercial-collections'

const KEY = 'commercial_collections_v1'
const sql = postgres(process.env.DATABASE_URL!, {ssl: 'require', max: 2})
type State = {raw: string | null; revision: number; collections: CommercialCollection[]}
export async function readCommercialCollections(): Promise<State> {
  const [row] = await sql<{value: string}[]>`SELECT value FROM site_config WHERE key=${KEY}`
  if (!row) return {raw: null, revision: 0, collections: []}
  const state = JSON.parse(row.value)
  if (!Array.isArray(state.collections) || !Number.isSafeInteger(state.revision)) throw new Error('Invalid collection state')
  return {raw: row.value, revision: state.revision, collections: orderCollections(state.collections)}
}
export async function saveCommercialCollections(current: State, collections: CommercialCollection[]) {
  const state = {revision: current.revision + 1, collections: orderCollections(collections)}
  const value = JSON.stringify(state)
  const rows = current.raw === null
    ? await sql`INSERT INTO site_config(key,value) VALUES (${KEY},${value}) ON CONFLICT(key) DO NOTHING RETURNING key`
    : await sql`UPDATE site_config SET value=${value}, updated_at=NOW() WHERE key=${KEY} AND value=${current.raw} RETURNING key`
  return rows.length ? state : null
}
export async function publicCommercialCollections() {
  try { return (await readCommercialCollections()).collections.filter(c => c.active) }
  catch (error) { console.error('Falha ao carregar coleções comerciais:', error); return [] }
}
