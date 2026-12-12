import type { Design } from './catalog'
import { editorialId } from './scenes'

export function quizCatalog(products: Design[]) {
  const mapped: Record<number, Design> = {}
  for(const product of products){
    for(const variant of product.variants){
      const id=editorialId(variant.link)
      if(id) mapped[id]=product
    }
  }
  return mapped
}
