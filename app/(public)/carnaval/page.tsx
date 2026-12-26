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
      <figure className="carnaval-photo">
        <img src="/obicha-ui/carnaval-2027.webp" alt="Amigos curtindo o Carnaval de rua com muito orgulho" width={1000} height={1000} fetchPriority="high"/>
      </figure>
    </section>
  </main>
}
