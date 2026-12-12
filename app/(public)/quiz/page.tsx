import {getProductsWithCollections} from '@/lib/db-collections'
import {buildCatalog} from '@/lib/storefront/catalog'
import {quizCatalog} from '@/lib/storefront/quiz-catalog'
import Quiz from '@/components/quiz/Quiz'

export const dynamic='force-dynamic'
export const metadata={title:'Quiz da estampa | Ô bicha!'}

export default async function QuizPage(){
  const products=buildCatalog(await getProductsWithCollections(false))
  return <Quiz catalog={quizCatalog(products)} />
}
