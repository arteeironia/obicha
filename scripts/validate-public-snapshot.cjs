const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const tasks = []
let now = 1000000
let syncs = 0
const server = {after: fn => tasks.push(fn)}
function load(file, dependencies) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}
  }).outputText
  const api = {}
  new Function('require','exports','Date','process',code)(id => {
    assert.ok(id in dependencies, id)
    return dependencies[id]
  },api,{now:()=>now},{env:{DATABASE_URL:'mock'}})
  return api
}
const snapshot = load('lib/storefront/public-snapshot.ts', {'next/server':server})
const db = load('lib/db-collections.ts', {
  'next/server':server,
  './storefront/public-snapshot':snapshot,
  './storefront/migrate-catalog':{ensureCatalog:async()=>{}},
  './storefront/sync-reserva':{refreshReservaCatalog:async()=>{syncs++;return {skipped:true}}},
  './storefront/catalog':{},
  postgres:()=>async ([query])=>query.includes('SELECT * FROM products')?[{id:1}]:[]
})
async function flush(){while(tasks.length) await tasks.shift()()}
async function main() {
  const rows = await db.getProductsWithCollections()
  assert.equal(rows[0].id,1)
  assert.equal(syncs,0)
  await db.getProductsWithCollections()
  await flush()
  assert.equal(syncs,1)
  now+=61000
  await db.getProductsWithCollections(false)
  assert.equal(tasks.length,0)
  let calls=0
  let value='published'
  const read=snapshot.publicSnapshot(async()=>{
    calls++
    if(value==='failure') throw Error('simulated outage')
    return value
  }, Boolean)
  assert.deepEqual(await Promise.all([read(),read()]),['published','published'])
  assert.equal(calls,1)
  for (value of ['failure',null,'updated']) {
    now+=61000
    assert.equal(await read(),'published')
    assert.equal(await read(),'published')
    assert.equal(tasks.length,1)
    await flush()
  }
  assert.equal(await read(),'updated')
  now+=901000
  value='fresh'
  assert.equal(await read(),'fresh')
  console.log('PASS deferred sync, direct reads, concurrent requests, failure, empty response, recovery and expiry')
}
main().catch(e=>{console.error(e);process.exitCode=1})
