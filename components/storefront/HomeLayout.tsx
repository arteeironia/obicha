import type {Design} from '@/lib/storefront/catalog'
import type {HomeContent} from '@/lib/storefront/content'
import type {CommercialCollection} from '@/lib/storefront/commercial-collections'
import {CommercialCollections} from './CommercialCollections'
import {CatalogCards} from './CatalogCards'
export default function HomeLayout({products,content,commercial=[],featured,spotlight}:{spotlight?:React.ReactNode;featured?:number[];commercial?:CommercialCollection[];products:Design[];content:HomeContent}){
 const hero=products.find(p=>p.id===content.hero.productId);
 const collections=[...new Set(products.flatMap(p=>p.collections))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 return <>  <main >
    <a className="carnaval-home-callout" href="/carnaval"><span><strong>Preparado pro Carnaval?</strong> <span>Camisetas pros bloquinhos em breve, com preço lá embaixo!</span></span><span className="carnaval-home-cta">Vem aí!</span></a>
    {spotlight ?? (<section className="hero wrap" id="inicio" aria-labelledby="hero-title">
      <div className="hero-copy">
<p className="eyebrow">★ DEBOCHE, AMOR E RESISTÊNCIA</p>
<h1 id="hero-title">{content.hero.title.split('\n').map((line,i,lines)=><span key={i}>{i===lines.length-1?<em>{line}</em>:line}{i<lines.length-1&&<br/>}</span>)}</h1>
<p className="intro">{content.hero.description}</p>
<div className="hero-actions">
<a className="button red" href="#vitrine">Encontrar minha estampa <span aria-hidden="true">↓</span>
</a>
<a className="text-link" href="#modelos">Me ajuda a escolher</a>
</div>
<div className="hero-foot">
<span >ESTAMPA AUTORAL</span>
<span >PRODUÇÃO SOB DEMANDA</span>
</div>
</div>
      <div className="hero-art">
<span className="hero-stamp">ORGULHO<br  />SEM DATA<br  />MARCADA ★</span>
<button className="hero-product" id="hero-product" aria-label={hero ? "Escolher modelo de "+hero.name : "Escolher modelo"}>
<img id="hero-image" width="600" height="600" fetchPriority="high" src={content.hero.image||hero?.image} alt={hero?.name||"Estampa Ô bicha!"} />
<span className="hero-product-caption"><span>{hero?.name}<small>{content.hero.caption}</small></span><span aria-hidden="true">↗</span></span></button>
<p className="hero-image-note">Imagem de referência da estampa. Veja os modelos disponíveis.</p>
</div>
    </section>)}
    <div hidden={!!spotlight} className="brand-ribbon" aria-hidden="true">VISTA O DEBOCHE <span >✦</span> ESPALHE O AMOR <span >✦</span> CARREGUE A RESISTÊNCIA <span >✦</span>
</div>
    <section className="promotion-section wrap" id="promotion-banners" aria-label="Campanhas Ô bicha!" hidden>
</section>
    <section className="catalog-section wrap" id="vitrine" aria-labelledby="catalog-title">
      <div className="section-head">
<div >
<h2 id="catalog-title">Na vitrine
</h2>
</div>
<a className="text-link" href="#modelos">Guia de peças</a>
</div>
      <div className="catalog-controls">
<div className="search-wrap">
<label className="sr-only" htmlFor="search">Buscar estampa ou coleção</label>
<span aria-hidden="true">⌕</span>
<input type="search" id="search" placeholder="Buscar estampa ou coleção" autoComplete="off" />
</div>
<label className="select-wrap">Modelo<select id="model-filter">
<option value="all">Todas as opções</option>
<option value="cotton">Camiseta de algodão</option>
<option value="peruvian">Algodão peruano</option>
<option value="stonewashed">Camiseta estonada</option>
<option value="tank">Regata</option>
<option value="oversized">Oversized</option>
<option value="sweatshirt">Moletom</option>
<option value="cropped">Cropped</option>
</select>
</label>
</div>
      <div className="collection-chips" id="collection-chips" role="group" aria-label="Filtrar por coleção">{collections.map(name=>
<button key={name} data-collection={name} aria-pressed="false">{name}</button>)}</div>
      <div className="results-row">
<p id="result-count" aria-live="polite" aria-atomic="true">{products.length} estampas</p>
<button className="clear-button" id="clear-filters" hidden>Limpar filtros ×</button>
</div>
      <div className="product-grid" id="product-grid">
<CatalogCards products={featured ? [...new Set([...featured.map(id=>products.find(p=>p.id===id)).filter((p):p is Design=>!!p),...products])].slice(0,4) : products.slice(0,12)}/>
</div>
<div className="empty-state" id="empty-state" hidden>
<span aria-hidden="true">✦</span>
<h3 >Ih, mana… dessa vez não rolou.</h3>
<p >Que tal tentar outro filtro?</p>
<button className="button navy" id="empty-clear">Ver todas as estampas</button>
</div>
      <div className="load-more-wrap">
<button className="button navy" id="load-more">Ver mais estampas ↓</button>
</div>
      <div className="show-catalog"><a className="button navy" id="catalog-all" href="/produtos">Ver catálogo completo</a><a className="text-link" href="/quiz">Qual é a sua, Yag? Faça o quiz</a></div>
      <p className="catalog-note" id="catalog-note">Catálogo Ô bicha!. Confira o preço final e a disponibilidade na Reserva Ink.</p>
    </section>
    <CommercialCollections collections={commercial}/>
    <section className="featured-section wrap" id="featured-section" aria-labelledby="featured-title">
<div className="section-head">
<div >
<p className="eyebrow">ESTAMPAS EM DESTAQUE</p>
<h2 id="featured-title">Orgulho em <em >boa companhia.</em>
</h2>
</div>
<a className="text-link" href="#vitrine">Ver todas as estampas ↓</a>
</div>
<div className="featured-grid" id="featured-grid">{content.featured.map(id=>products.find(p=>p.id===id)).filter((p):p is Design=>!!p).map(p=><article className="featured-card" key={p.id}><a href={p.variants[0].link} data-featured={p.id}><img src={p.scene || p.image} alt={p.name} width={600} height={600} loading="lazy"/><span>{p.name} ↗</span></a></article>)}
</div>
</section>
    <section className="models-section" id="modelos" aria-labelledby="models-title">
<div className="wrap">
      <div className="section-head">
<div >
<p className="eyebrow">02 / ENCONTRE SUA PEÇA</p>
<h2 id="models-title">Mesma estampa.<br  />
<em >O seu jeito de usar.</em>
</h2>
</div>
<p >Algodão também está na regata e na oversized.<br  />O que muda é o tecido, o acabamento ou o corte. Escolha o que faz sentido pra você.</p>
</div>
      <label className="guide-picker" htmlFor="guide-model">Quero entender a diferença<select id="guide-model" aria-controls="model-panel">
<option value="cotton">Camiseta de algodão</option>
<option value="peruvian">Algodão peruano</option>
<option value="stonewashed">Camiseta estonada</option>
<option value="tank">Regata</option>
<option value="oversized">Oversized</option>
<option value="sweatshirt">Moletom</option>
<option value="cropped">Cropped</option>
</select>
</label>
      <div className="model-detail" id="model-panel" aria-live="polite">
<div >
<p className="eyebrow" id="model-kicker">
</p>
<h3 id="model-title">
</h3>
<p id="model-description">
</p>
</div>
<div className="model-facts">
<p id="model-material">
</p>
<p id="model-fit">
</p>
</div>
<button className="button navy" id="see-model">Ver estampas neste modelo ↓</button>
</div>
      <p className="model-source">Escolha o modelo para ver os detalhes da peça. Confira tamanhos, cores e disponibilidade na Reserva Ink.</p>
    </div>
</section>
    <section className="quiz-strip wrap" id="quiz" aria-labelledby="quiz-title">
<div >
<p className="eyebrow">NÃO SABE POR ONDE COMEÇAR?</p>
<h2 id="quiz-title">Qual é a sua, <em>Yag?</em>
</h2>
<p >Cinco perguntas para escolher uma camiseta pra você ou pra presente.</p>
</div>
<a className="button red" href="/quiz">Fazer o quiz da estampa ↗</a>
</section>
    <section className="how-section" id="como-comprar" aria-labelledby="how-title">
      <div className="wrap">
        <h2 id="how-title">Como comprar</h2>
        <p>A Reserva Ink produz e entrega. Você escolhe tamanho e cor, calcula o frete e pode pagar no cartão em até 6x sem juros por lá.</p>
      </div>
    </section>
    <section className="manifesto-section" id="manifesto" aria-labelledby="manifesto-title">
<div className="wrap manifesto-layout">
<div >
<p className="eyebrow">MANIFESTO / DESDE SEMPRE, UM GRITO DE LIBERDADE</p>
<h2 id="manifesto-title">Bicha.<br  />
<em >Com orgulho.</em>
<br  />E ponto.</h2>
<p className="manifesto-signature">VISTA O DEBOCHE.<br  />ESPALHE O AMOR.<br  />CARREGUE A RESISTÊNCIA.</p>
</div>
<div className="manifesto-copy">
<blockquote >Pegamos uma palavra que tentaram usar para nos silenciar e a transformamos no nosso maior selo de orgulho, autoridade visual e estilo.</blockquote>
<p >A Ô bicha! nasceu da urgência de ressignificar. Tem a vibração da Pop Art, a paixão pela cultura geek e a potência da cultura queer. Tem marra, representatividade e deboche fino.</p>
<p >É pra quem já ouviu que precisava baixar o tom, esconder o afeto ou caber num padrão. Pra quem ocupa as ruas e quer se reconhecer no que veste.</p>
<p className="manifesto-punch">Camisetas e outras peças.<br  />Manifestos portáteis. Pra existir do seu jeito.</p>
<a className="text-link" href="/blog/quando-a-arte-e-ironia-virou-o-bicha-1779670650134" target="_blank" rel="noopener noreferrer">Como a Arte &amp; Ironia virou Ô bicha! ↗</a>
</div>
</div>
</section>
    <section className="mission-section wrap" id="missao" aria-labelledby="mission-title">
<div className="section-head">
<div >
<p className="eyebrow">NOSSA MISSÃO</p>
<h2 id="mission-title">Peças com identidade.<br  />
<em >Escolhas com propósito.</em>
</h2>
</div>
<p >Da criação ao cuidado com quem veste.<br  />O que a gente acredita precisa aparecer no que faz.</p>
</div>
<div className="mission-points">
<article >
<span >01 / REPRESENTATIVIDADE</span>
<h3 >Se reconhecer também é vestir.</h3>
<p >Estampas autorais que colocam a cultura queer, o humor e o orgulho no centro da conversa.</p>
</article>
<article >
<span >02 / SOB DEMANDA</span>
<h3 >A peça começa no seu pedido.</h3>
<p >A Ô bicha! cria a estampa. A Reserva Ink produz e envia a peça depois da compra.</p>
</article>
<article >
<span >03 / CUIDADO</span>
<h3 >O atendimento é com a gente.</h3>
<p >Dúvidas sobre prazo, pagamento ou troca? A conversa continua com a Ô bicha!, pelo WhatsApp ou e-mail.</p>
</article>
</div>
</section>
    <section className="universe-section wrap" id="universo" aria-labelledby="universe-title">
<div className="section-head">
<div >
<p className="eyebrow">PRA ALÉM DA ESTAMPA</p>
<h2 id="universe-title">A gente também<br  />
<em >tem o que dizer.</em>
</h2>
</div>
<p >Tem opinião, tem cuidado e tem espaço<br  />pra construir junto.</p>
</div>
<div className="universe-layout">
<article className="blog-feature">
<p className="eyebrow">BLOG / DEBOCHE COM CONTEÚDO</p>
<p className="article-date">09 de outubro de 2026</p>
<h3 >Eu tenho medo.<br  />E é por isso que<br  />não vou me calar.</h3>
<a className="button red" href="/blog/eu-tenho-medo-e-e-por-isso-que-nao-vou-me-calar-1791580200480" target="_blank" rel="noopener noreferrer">Ler o texto ↗</a>
<a className="text-link" href="/blog">Todos os textos do blog ↗</a>
</article>
<article className="universe-item">
<p className="eyebrow">RESPIRA / POR Ô BICHA!</p>
<h3 >Um dia de cada vez.</h3>
<p >Um app para acompanhar a vida sem cigarro, com espaço para os dias fáceis e os difíceis.</p>
<a className="text-link" href="/respira">Abrir o Respira</a>
</article>
<article className="universe-item">
<p className="eyebrow">PARCERIAS</p>
<h3 >Você tem uma ideia?<br  />A gente tem ouvidos.</h3>
<p >Colabs com criadores, influenciadores, lojas e marcas que compartilham deboche, amor e resistência.</p>
<a className="text-link" href="/parcerias">Vamos criar juntos ↗</a>
</article>
</div>
</section>
    <section className="social-section" id="redes" aria-labelledby="social-title">
<div className="wrap">
<p className="eyebrow">SIGA, CONVERSE, COMPARTILHE</p>
<h2 id="social-title">A gente vive <em >nas redes.</em>
</h2>
<div className="social-links">
<a href="https://www.instagram.com/obicha_camisetas/" target="_blank" rel="noopener noreferrer">
<span >Instagram</span>
<span aria-hidden="true">↗</span>
</a>
<a href="https://www.tiktok.com/@obicha_camisetas" target="_blank" rel="noopener noreferrer">
<span >TikTok</span>
<span aria-hidden="true">↗</span>
</a>
<a href="https://br.pinterest.com/Obicha_camisetas/" target="_blank" rel="noopener noreferrer">
<span >Pinterest</span>
<span aria-hidden="true">↗</span>
</a>
<a href="https://wa.me/5519989254769" target="_blank" rel="noopener noreferrer">
<span >WhatsApp</span>
<span aria-hidden="true">↗</span>
</a>
</div>
</div>
</section>
  </main>
  <dialog id="image-dialog" className="image-viewer" aria-label="Imagem ampliada da estampa">
<div className="image-viewer-toolbar"><button type="button" id="image-zoom" aria-pressed="false">Zoom +</button><a id="image-original" target="_blank" rel="noopener noreferrer">Abrir original ↗</a><button type="button" id="image-close" aria-label="Fechar imagem ampliada">Fechar ×</button></div>
<div className="image-viewer-stage" id="image-stage"><img id="image-large" alt="" /></div>
</dialog>
  <dialog id="product-dialog" aria-labelledby="dialog-title">
<button className="dialog-close" id="dialog-close" aria-label="Fechar detalhes do produto">×</button>
<div className="dialog-layout">
<div className="dialog-picture">
<button type="button" id="image-expand" className="image-expand" aria-label="Ampliar imagem da estampa"><img id="dialog-image" alt="" width="600" height="600" /><span>Ampliar imagem ⤢</span></button>
<p id="dialog-image-note">
</p>
</div>
<div className="dialog-content">
<p className="eyebrow">SUA ESTAMPA, SEU MODELO</p>
<h2 id="dialog-title">
</h2>
<div className="product-share"><button type="button" id="product-share" className="button outline">Manda pras manas ↗</button><button type="button" id="product-copy" className="button outline">Copiar link</button><a id="product-page-link" className="text-link">Abrir página da estampa</a><p id="product-share-status" role="status" aria-live="polite"></p><input id="product-share-url" aria-label="Link direto desta estampa" readOnly hidden /></div>
<p className="dialog-label">Escolha sua peça</p>
<div className="variant-options" id="variant-options" role="group" aria-label="Modelos desta estampa">
</div>
<div className="selected-detail">
<h3 id="selected-title">
</h3>
<p id="selected-description">
</p>
</div>
<details className="size-guide" id="size-guide">
<summary id="size-guide-title">📏 Eu uso G, mas vamos dizer que eu uso P<small>Consultar tabela de medidas</small></summary>
<div id="size-guide-content">
</div>
</details>
<div id="product-reviews" className="product-review-panel" hidden>
</div>
<p className="dialog-label" id="partner-choice-label">Loja deste modelo</p>
<div id="partner-options" className="partner-options" role="group" aria-label="Loja parceira deste modelo">
</div>
<div className="purchase-panel">
<div className="purchase-heading">
<span id="selected-partner">
</span>
<strong id="selected-price">
</strong>
</div>
<p id="destination-message">
</p>
<a className="button red buy-link" id="buy-link" target="_blank" rel="noopener noreferrer">
</a>
<p className="purchase-note">Até 6x sem juros no cartão. Escolha tamanho e cor e calcule o frete na Reserva Ink.</p>
</div>
</div>
</div>
</dialog>
</>
}
