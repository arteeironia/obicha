import {cache} from 'react'
import {getSiteConfig} from '../db'
import {getCollections} from '../db-collections'
import {publicCommercialCollections} from '../commercial-collection-store'
import {publicSnapshot} from './public-snapshot'

export const publicNavigation = cache(publicSnapshot(async () => {
  const [config, collections, commercial] = await Promise.all([
    getSiteConfig(), getCollections(), publicCommercialCollections()
  ])
  return {config, collections, campaigns: commercial}
}))
