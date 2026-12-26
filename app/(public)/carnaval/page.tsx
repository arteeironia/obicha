import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Carnaval 2027 | Ô bicha!',
  description: 'Preparado pro Carnaval? A Ô bicha! já está preparando camisetas pros broquinhos. Em breve, muito deboche e preço lá embaixo!',
  alternates: { canonical: '/carnaval' },
}

export default function Carnaval() {
  return <main className="carnaval-page">
    <section className="wrap carnaval-hero" aria-labelledby="carnaval-title">
      <div className="carnaval-copy">
        <p className="carnaval-kicker">CARNAVAL 2027 · EM BREVE</p>
        <h1 id="carnaval-title">Preparado pro <em>Carnaval?</em></h1>
        <p>A gente já tá preparando as camisetas pros broquinhos. Em breve, muito deboche, orgulho e preço lá embaixo!</p>
        <div className="carnaval-actions">
          <a className="button red" href="https://www.instagram.com/obicha_camisetas/" target="_blank" rel="noopener noreferrer">Acompanhar as novidades</a>
          <Link className="text-link" href="/produtos">Enquanto isso, dá um close na loja</Link>
        </div>
      </div>
      <section className="carnaval-preview" aria-label="Prévia das estampas de Carnaval">
        <div className="carnaval-preview-grid">
          <figure className="carnaval-photo">
            <img src="/obicha-ui/carnaval-pave.webp" alt="Camiseta branca Não sou pavê em um broquinho de Carnaval" width={1024} height={1024} fetchPriority="high"/>
            <figcaption>Não sou pavê.</figcaption>
          </figure>
          <figure className="carnaval-photo">
            <img src="/obicha-ui/carnaval-tequila.webp" alt="Camiseta amarela Te: amo ou quila, com quila marcada" width={1024} height={1024}/>
            <figcaption>Te: ( ) amo (X) quila.</figcaption>
          </figure>
        </div>
        <p className="carnaval-preview-note">Um gostinho do que vem aí. Em breve na loja!</p>
      </section>
    </section>
  </main>
}
