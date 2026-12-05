import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildCatalog} from '../lib/storefront/catalog.ts'
import {collectionPath, collectionProducts, orderCollections, slugify, validateCollection} from '../lib/storefront/commercial-collections.ts'

const titles = ['Sereio Maromba','Sereio Encantador','Sereio Solar','Boteco do Sereio','Amor sem Maré','Sereio de Boa','Sereio Vintage','Sereio de Martini','Amor em Alto-Mar']
const other = {id:90,name:'Outra estampa Queer',link:'https://reserva.ink/90',collections:[{name:'Queer'}]}
const source = [...titles.map((name,i) => ({id:i+1,name,link:'https://reserva.ink/'+(i+1),collections:i===6?[]:[{name:'Queer'}]})),other]
const input = {title:'O Encanto dos Sereios',description:'',image_url:'',focus:50,position:0,active:true,featured:true,categorySlugs:['queer'],productIds:titles.map((_,i)=>i+1)}

test('independent collection shows exactly nine selected designs, even one not tagged Queer', () => {
  const catalog = buildCatalog(source)
  const row = {...validateCollection(input),slug:slugify(input.title)}
  assert.equal(collectionPath(row.slug),'/campanha/o-encanto-dos-sereios')
  assert.deepEqual(collectionProducts(row,catalog).map(p=>p.name),titles)
  assert.equal(catalog.filter(p=>p.collections.includes('Queer')).length,9)
  assert.equal(catalog.find(p=>p.id===7).collections.length,0)
})

test('stored order survives selected aliases, hidden products and a retired item', () => {
  const catalog = buildCatalog([...source.map(p=>p.id===9?{...p,hidden:true}:p),{id:101,catalog_group_id:1,name:'alias'}])
  const row = {...input,slug:'sereios',productIds:[4,101,1,9,200,2]}
  assert.deepEqual(collectionProducts(row,catalog).map(p=>p.id),[4,1,2])
})

test('validates public content and allows an empty draft', () => {
  assert.throws(()=>validateCollection({...input,productIds:[]}))
  assert.throws(()=>validateCollection({...input,image_url:'javascript:alert(1)'}))
  assert.throws(()=>validateCollection({...input,focus:101}))
  assert.throws(()=>validateCollection({...input,categorySlugs:['..']}))
  assert.deepEqual(validateCollection({...input,active:false,productIds:[]}).productIds,[])
  assert.deepEqual(validateCollection({...input,categorySlugs:['queer','queer'],productIds:[1,1]}).categorySlugs,['queer'])
  assert.equal(validateCollection({...input,image_url:'https://res.cloudinary.com/demo/image/upload/cover.jpg'}).focus,50)
})

test('featured order is independent of category and title can be accented',()=>{
  assert.equal(slugify('  Coleção Índigo! '),'colecao-indigo')
  assert.deepEqual(orderCollections([{...input,slug:'last',position:2},{...input,slug:'first',position:1}]).map(c=>c.slug),['first','last'])
})
