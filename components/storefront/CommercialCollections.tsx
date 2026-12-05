import Link from 'next/link'
import {COLLECTION_COVER, collectionPath, type CommercialCollection} from '@/lib/storefront/commercial-collections'
import styles from './commercial-collections.module.css'

export function CollectionCover({collection}: {collection: CommercialCollection}) {
  return collection.image_url ? <img src={collection.image_url} alt="" width={960} height={540} loading="lazy" style={{...COLLECTION_COVER, objectPosition:'50% '+collection.focus+'%'}}/> : null
}

export function CommercialCollections({collections}: {collections: CommercialCollection[]}) {
  if (!collections.length) return null
  return <section className={'wrap '+styles.section} aria-labelledby="commercial-collections-title">
    <p className="eyebrow">COLEÇÕES Ô BICHA!</p>
    <h2 id="commercial-collections-title">Coleções em destaque</h2>
    <ul className={styles.track}>
      {collections.map(collection => <li key={collection.slug}>
        <Link href={collectionPath(collection.slug)} className={styles.card}>
          <CollectionCover collection={collection}/>
          <div className={styles.copy}><h3>{collection.title} <span aria-hidden="true">↗</span></h3>{collection.description && <p>{collection.description}</p>}</div>
        </Link>
      </li>)}
    </ul>
  </section>
}
