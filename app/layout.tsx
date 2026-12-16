import type { Metadata } from 'next'
import { Bebas_Neue, Playfair_Display, DM_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import PageViewTracker from '@/components/PageViewTracker'
import MetaPixelLoader from '@/components/MetaPixelLoader'
import CookieConsent from '@/components/CookieConsent'
import './globals.css'

const bebasNeue = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' })
const playfairDisplay = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://www.obicha.com.br'),
  title: 'Ô bicha! — Camisetas LGBT, Gay e Queer com Orgulho',
  description: 'Camisetas LGBT, gay, queer e alternativas feitas no Brasil. Estampas únicas com orgulho, deboche e resistência. Encontre presentes para namorado e amigos gays, compare modelos e compre nas lojas parceiras.',
  keywords: [
    'camiseta LGBT', 'camiseta gay', 'camiseta queer', 'camiseta orgulho gay',
    'camiseta urso gay', 'camiseta estampada diferente', 'camiseta pop culture',
    'camiseta geek gay', 'camiseta fetiche', 'moda LGBT Brasil', 'camiseta orgulho LGBTQ',
    'camiseta deboche', 'camiseta alternativa', 'camiseta resistência', 'moda queer Brasil',
    'camiseta estampada Brasil', 'Ô bicha', 'presente para namorado gay', 'presentes para amigos gays', 'presente LGBT', 'presente para marido gay', 'presente para casal gay', 'amigo secreto LGBT'
  ],
  verification: {
    google: 'T2BZ-F27C4XoTO5HsJv-CdLrr659zXpiHKHezaJGTxA',
    other: {
      'p:domain_verify': 'aca85f278bad61f2805156433d3eb857',
      'business-profile-verification': 'KZfLJ-w1M0CS2J_HGalzZSrfEYuXBxSpT8FqRyXr4GI',
    },
  },
  openGraph: {
    title: 'Ô bicha! — Camisetas com Orgulho',
    description: 'Deboche, amor e resistência. Feito no Brasil.',
    url: 'https://www.obicha.com.br',
    siteName: 'Ô bicha!',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: '/banner.png', width: 1774, height: 887, alt: 'Ô bicha! — Deboche, amor e resistência' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ô bicha! — Camisetas com Orgulho',
    description: 'Deboche, amor e resistência. Feito no Brasil.',
    images: ['/banner.png'],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://www.obicha.com.br' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${bebasNeue.variable} ${playfairDisplay.variable} ${dmSans.variable}`}>
        {children}
        <PageViewTracker />
        <MetaPixelLoader />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  )
}
