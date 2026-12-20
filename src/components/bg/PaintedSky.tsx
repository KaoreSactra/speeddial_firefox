'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    CeuPintado?: { pintar: (el: HTMLElement) => void }
  }
}

/** Céu pintado em canvas (tema "Céu Pintado"). O script repinta sozinho quando a largura muda. */
export default function PaintedSky() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    import('@/lib/ceu-pintado.js').then(() => {
      const el = ref.current
      if (alive && el && !el.querySelector('canvas')) window.CeuPintado?.pintar(el)
    })
    return () => {
      alive = false
    }
  }, [])

  return <div ref={ref} className="sd-sky" data-ceu="aquarela" data-semente="7" aria-hidden />
}
