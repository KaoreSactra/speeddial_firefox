'use client'
import type { CardArt } from '@/lib/cards'
import { createParticles } from '@/lib/poke-particles'
import { spriteUrl, TYPE_COLORS } from '@/lib/pokemon'
import { useEffect, useRef } from 'react'

// Um pixel da partícula = 2 da tela, como no Poke Chest.
const PIXEL = 2

/** Cenário animado: céu nas cores do tipo, partículas, o Pokémon respirando e o texto em destaque. */
export default function PokemonArt({ art, name }: { art: Extract<CardArt, { type: 'pokemon' }>; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [first = 0, second] = art.types
  const text = art.text || name

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const draw = createParticles(second === undefined ? [first] : [first, second])
    let frame = 0
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop)
      const width = Math.ceil(element.clientWidth / PIXEL)
      const height = Math.ceil(element.clientHeight / PIXEL)
      if (element.width !== width || element.height !== height) {
        element.width = width
        element.height = height
      }
      draw(context, width, height, ms / 1000)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [first, second])

  const colors = { '--t1': TYPE_COLORS[first], '--t2': TYPE_COLORS[second ?? first] } as React.CSSProperties

  return (
    <div className="pk pointer-events-none h-full w-full rounded-[inherit] select-none" style={colors}>
      <span className="pk-mark" aria-hidden>
        {art.species}
      </span>
      <i className="pk-hill pk-a" />
      <i className="pk-hill pk-b" />
      <i className="pk-ring" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pk-sprite" src={spriteUrl(art.id)} alt="" draggable={false} referrerPolicy="no-referrer" />
      <canvas ref={canvas} aria-hidden />
      {/* textos longos encolhem para caber */}
      <strong className="pk-text" style={{ fontSize: `${Math.min(14, 130 / Math.max(text.length, 1))}cqw` }}>
        {text}
      </strong>
    </div>
  )
}
