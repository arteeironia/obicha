import type { Design } from '@/lib/storefront/catalog'
import { displayImage } from '@/lib/storefront/scenes'

const currency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'})

export function CatalogCards({products}: {products: Design[]}) {
  return <>{products.map(product => {
    const singleModel = product.variants.length === 1
    const href = product.slug
      ? '/produtos/' + encodeURIComponent(product.slug)
      : '/?product=' + product.id
    const external = {};
    const prices = product.variants.map(variant => Number(variant.price.replace(/R\$\s*|\./g, '').replace(',', '.'))).filter(price => Number.isFinite(price) && price > 0)
    const price = prices.length ? (singleModel ? '' : 'A partir de ') + currency.format(Math.min(...prices)) : 'Preço na Reserva Ink'
    const action = 'Dá um close!'

    return <article className="product-card" key={product.id}>
      <div className="look-frame" data-name={product.name} data-link={product.variants[0]?.link} data-other={product.scene?displayImage(product.variants[0]?.image||product.image):undefined}>
      <a href={href} {...external} className={'product-image'+(product.scene?' in-use':'')} aria-label={`${action}: ${product.name}`}>
        <img src={product.scene || displayImage(product.image)} alt={product.name} width={600} height={600} loading="lazy" />
      </a>
      {product.scene&&<><button type="button" className="look-arrow" aria-label="Imagem anterior">‹</button><button type="button" className="look-arrow" aria-label="Próxima imagem">›</button></>}
      </div>
      <div className="product-info">
        <h3><a href={href} {...external}>{product.name}</a></h3>
        <p className="product-price">{price}<br /><small>Até 6x sem juros no cartão</small></p>
        <a className="button navy" href={href} {...external}>{action} ↗</a>
      </div>
    </article>
  })}</>
}
