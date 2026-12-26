import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Carnaval 2027 | Ô bicha!',
  description: 'Preparado pro Carnaval? A Ô bicha! já está preparando camisetas pros bloquinhos. Em breve, muito deboche e preço lá embaixo!',
  alternates: { canonical: '/carnaval' },
}

export default function Carnaval() {
  return <main className="carnaval-page">
    <section className="wrap carnaval-hero" aria-labelledby="carnaval-title">
      <div className="carnaval-copy">
        <p className="carnaval-kicker">CARNAVAL 2027 · EM BREVE</p>
        <h1 id="carnaval-title">Preparado pro <em>Carnaval?</em></h1>
        <p>A gente já tá preparando as camisetas pros bloquinhos. Em breve, muito deboche, orgulho e preço lá embaixo!</p>
        <div className="carnaval-actions">
          <a className="button red" href="https://www.instagram.com/obicha_camisetas/" target="_blank" rel="noopener noreferrer">Acompanhar as novidades</a>
          <Link className="text-link" href="/produtos">Enquanto isso, dá um close na loja</Link>
        </div>
      </div>
      <div className="carnaval-poster" aria-label="O preço vai descer. O deboche vai subir.">
        <div className="carnaval-confetti" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
        <div className="carnaval-poster-inner" aria-hidden="true">
          <span className="carnaval-poster-top">Ô BICHA! APRESENTA</span>
          <span className="carnaval-poster-price">O PREÇO<br/>VAI<br/><b>DESCER.</b></span>
          <span className="carnaval-poster-deboche">O DEBOCHE<br/>VAI SUBIR. ✦</span>
        </div>
      </div>
    </section>
    <div className="carnaval-ribbon" aria-hidden="true">DEBOCHE <span>✦</span> GLITTER <span>✦</span> ORGULHO <span>✦</span> FOLIA</div>
  </main>
}
