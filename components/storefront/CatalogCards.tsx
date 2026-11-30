import type { Design } from '@/lib/storefront/catalog'

const currency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'})

export function CatalogCards({products}: {products: Design[]}) {
  return <>{products.map(product => {
    const singleModel = product.variants.length === 1
    const href = singleModel ? product.variants[0].link : product.slug
      ? '/produtos/' + encodeURIComponent(product.slug)
      : '/?product=' + product.id
    const external = singleModel ? {target:'_blank',rel:'noopener noreferrer'} : {};
    const prices = product.variants.map(variant => Number(variant.price.replace(/R\$\s*|\./g, '').replace(',', '.'))).filter(price => Number.isFinite(price) && price > 0)
    const price = prices.length ? (singleModel ? '' : 'A partir de ') + currency.format(Math.min(...prices)) : 'Preço na Reserva Ink'
    const action = singleModel ? 'Comprar na Reserva Ink' : 'Ver modelos'

    return <article className="product-card" key={product.id}>
      <a href={href} {...external} className="product-image" aria-label={`${action}: ${product.name}`}>
        <img src={product.image} alt={product.name} width={600} height={600} loading="lazy" />
      </a>
      <div className="product-info">
        <h3><a href={href} {...external}>{product.name}</a></h3>
        <p className="product-price">{price}<br /><small>Até 6x sem juros no cartão</small></p>
        <a className="button navy" href={href} {...external}>{action} ↗</a>
      </div>
    </article>
  })}</>
}
