import pecas from './pecas.json'
import './natal.css'

export const metadata={title:'Natal com veneno | Ô bicha!',description:'Oito presentes pro namorado, pra marmita e pro contatinho.',robots:{index:false,follow:false},alternates:{canonical:'/natal'}}
const groups=[
  {id:'namorado',name:'Pro namorado',intro:'Pra quem já tem a chave, a senha do streaming e o seu coração. Romance, sim. Brega, jamais.',items:pecas.slice(0,3)},
  {id:'marmita',name:'Pra marmita',intro:'Pra quem treina, sua e ainda arranja tempo pra você. Força, glitter e zero discrição na academia.',items:pecas.slice(3,6)},
  {id:'contatinho',name:'Pro contatinho',intro:'Ainda não é namoro, mas já merece presente? Então que seja um presente com segundas intenções.',items:pecas.slice(6)}
]
const steps=[
 ['Escolha as peças','“Quero essa” abre a peça na Reserva Ink em outra aba. Volte aqui pra escolher a próxima.'],
 ['Acerte no tamanho','Confira a tabela de medidas, escolha cor e tamanho e adicione ao carrinho.'],
 ['Confira o benefício','Abra “Ver cupons disponíveis” na página do produto. Copie NATAL Ô BICHA! e confirme o desconto no carrinho antes de pagar.'],
 ['Calcule a entrega','A produção sob demanda leva de 2 a 5 dias úteis. Some o prazo de envio para o seu CEP.']
]
export default function Natal(){
 const active=Date.now()<Date.parse('2026-12-24T00:00:00-03:00')
 return <main className="noel" id="natal">
  <section className="wrap n-top">
   <div><p className="eyebrow">✦ Natal com veneno &nbsp; / &nbsp; 2026</p>
   <h1>Tem pro <em>namorado</em>,<br/>tem pra <em>marmita</em>,<br/>tem pro <em>contatinho</em>.</h1>
   <p>Oito estampas escolhidas a dedo pra resolver seu Natal. E se sobrar uma pra você, a gente guarda segredo.</p>
   <a className="button red" href="#namorado">Ver curadoria ↓</a>
   {active&&<a className="text-link" href="#desconto">Até R$ 70 OFF ↓</a>}</div>
   <nav className="n-photos" aria-label="Pra quem é o presente?">{groups.map(g=><a key={g.id} href={'#'+g.id}><img src={'/obicha-ui/looks/'+g.items[0].id+'.webp'} alt=""/><span>{g.name} ↓</span></a>)}</nav>
  </section>
  <section id="desconto" className="n-band"><div className="wrap">
   {active?<><div><p className="eyebrow">★ NATAL Ô BICHA! · ATÉ 23/12/2026</p><h2>Desconto progressivo</h2>
   <p>Na peça, abra <b>“Ver cupons disponíveis”</b>. Copie NATAL Ô BICHA! e confira o desconto no carrinho.</p></div>
   <ol>{[20,35,50,70].map((v,i)=><li key={v}>{i+2} peças<strong>R$ {v} OFF</strong></li>)}</ol></>:<p>O desconto de Natal terminou em 23/12/2026.</p>}
  </div></section>
  <nav className="wrap n-jump" aria-label="Curadorias de Natal">{groups.map(g=><a key={g.id} href={'#'+g.id}>{g.name}</a>)}</nav>
  {groups.map((g,i)=><section className="wrap n-row" key={g.id} id={g.id}>
    <header><p className="eyebrow">✦ Curadoria 0{i+1}</p><h2>{g.name}</h2><p>{g.intro}</p></header>
    {g.items.map(p=><article className="product-card" key={p.id}>
     <div className="look-frame" data-checked="yes" data-other={p.mock} data-name={p.name}>
      <a className="product-image in-use" href={p.link} target="_blank" rel="noopener noreferrer"><img loading="lazy" src={'/obicha-ui/looks/'+p.id+'.webp'} alt={p.kind+' '+p.name}/></a>
      <button className="look-arrow" aria-label={'Imagem anterior de '+p.name}>‹</button><button className="look-arrow" aria-label={'Próxima imagem de '+p.name}>›</button>
     </div>
     <div className="product-info"><h3>{p.kind} {p.name}</h3><p>{p.pitch}</p>
     <p className="product-price">R$ {p.price}<br/><small>6x de R$ {p.installment} sem juros</small></p>
     <a href={p.link} target="_blank" rel="noopener noreferrer" className="button navy" aria-label={'Quero essa · '+p.name+' na Reserva Ink'}>Quero essa ↗</a></div>
    </article>)}
  </section>)}
  <section id="como" className="wrap n-help"><h2>Como funciona, sem enrolação</h2>
    <ol>{steps.map(([title,desc],i)=>!active&&i===2?null:<li key={title}><h3>{title}</h3><p>{desc}</p></li>)}</ol>
    <h2>Perguntas de quem já foi enganado por promoção</h2>
    {active&&<details><summary>Como uso o cupom?</summary>Copie NATAL Ô BICHA! em “Ver cupons disponíveis” e use o cupom na compra. Misture as curadorias a partir de duas peças e confira o total no carrinho. Só vale um cupom por compra.</details>}
    <details><summary>Chega antes do Natal?</summary>Depende do CEP e da produção. Confira a previsão na Reserva Ink antes de pagar. A data da promoção não garante a entrega até o Natal.</details>
    <details><summary>E se eu errar o tamanho?</summary>A primeira troca é grátis, conforme a <a href="https://lojareservaink.obicha.com.br/obichacamisetas/exchanges_and_returns">política de trocas da loja</a>.</details>
    <details><summary>Posso parcelar?</summary>Sim, em até 6x sem juros no cartão.</details>
    <details><summary>Deu problema no pedido. Falo com quem?</summary><a href="https://wa.me/5519989254769">Fala com a Ô bicha! no WhatsApp ↗</a></details>
  </section>
  <section className="n-end"><div className="wrap"><p className="eyebrow">✦ Deboche, amor e resistência</p><h2>Faltou alguém?</h2>
  {active&&<p>Namorado, marmita, contatinho e você. Quatro peças, R$ 50 OFF com o benefício de Natal.</p>}
  <a className="button red" href="/produtos">Ver a loja completa ↗</a> <a href="#natal" className="text-link">Voltar ao topo ↑</a></div></section>
 </main>
}
