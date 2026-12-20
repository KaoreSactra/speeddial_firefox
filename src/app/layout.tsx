import { Bg } from '@/components'
import ThemeProvider from '@/components/theme/ThemeProvider'
import { THEME_INIT_SCRIPT } from '@/lib/theme'
import '@/styles/globals.css'
import type { Metadata } from 'next'
import { Archivo, Caveat, Cinzel, Creepster, Figtree, Fraunces, Marcellus, Nunito_Sans, Space_Mono, Orbitron, Outfit, Press_Start_2P, Rajdhani, Space_Grotesk, Unbounded, VT323 } from 'next/font/google'

// Fontes dos temas: carregam só quando o tema que as usa está ativo (preload desligado).
const hud = Rajdhani({ subsets: ['latin'], display: 'swap', preload: false, weight: ['500', '600', '700'], variable: '--font-hud' })
const vt = VT323({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-vt' })
const pixel = Press_Start_2P({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-pixel' })
const hand = Caveat({ subsets: ['latin'], display: 'swap', preload: false, weight: ['500', '700'], variable: '--font-hand' })
const grot = Space_Grotesk({ subsets: ['latin'], display: 'swap', preload: false, weight: ['500', '700'], variable: '--font-grot' })
const orb = Orbitron({ subsets: ['latin'], display: 'swap', preload: false, weight: ['500', '700'], variable: '--font-orb' })
const creep = Creepster({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-creep' })
const cinzel = Cinzel({ subsets: ['latin'], display: 'swap', preload: false, weight: ['500', '600', '700'], variable: '--font-cinzel' })
const marcellus = Marcellus({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-marcellus' })
const nunito = Nunito_Sans({ subsets: ['latin'], display: 'swap', preload: false, variable: '--font-nunito' })
const fraunces = Fraunces({ subsets: ['latin'], display: 'swap', preload: false, style: ['normal', 'italic'], variable: '--font-fraunces' })
const figtree = Figtree({ subsets: ['latin'], display: 'swap', preload: false, variable: '--font-figtree' })
const archivo = Archivo({ subsets: ['latin'], display: 'swap', preload: false, style: ['normal', 'italic'], axes: ['wdth'], variable: '--font-archivo' })
const spaceMono = Space_Mono({ subsets: ['latin'], display: 'swap', preload: false, weight: ['400', '700'], variable: '--font-space-mono' })
const outfit = Outfit({ subsets: ['latin'], display: 'swap', preload: false, variable: '--font-outfit' })
const unbounded = Unbounded({ subsets: ['latin'], display: 'swap', preload: false, variable: '--font-unbounded' })
const fontVars = [outfit, unbounded, marcellus, nunito, fraunces, figtree, archivo, spaceMono, hud, cinzel, vt, pixel, hand, grot, orb, creep].map((f) => f.variable).join(' ')

export const metadata: Metadata = {
  title: 'Aba Inicial',
  description: 'by Gus_Sactra',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={fontVars} data-theme="default-dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-display overflow-hidden text-nowrap select-none">
        <ThemeProvider>
          <Bg />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
