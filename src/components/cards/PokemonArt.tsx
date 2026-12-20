'use client'
import type { CardArt } from '@/lib/cards'
import { createParticles } from '@/lib/poke-particles'
import { artworkUrl, pokemonLabel, spriteUrl, TYPE_COLORS } from '@/lib/pokemon'
import { useEffect, useLayoutEffect, useRef } from 'react'

// Um pixel da partícula = 2 da tela, como no Poke Chest.
const PIXEL = 2

/** Encolhe o texto até caber; nomes longos com espaço quebram em duas linhas em vez de ficar miúdos. */
function fitText(element: HTMLElement) {
  const overflows = () =>
    element.scrollWidth > element.clientWidth ||
    element.scrollHeight > 2.5 * parseFloat(getComputedStyle(element).fontSize)
  let size = 14
  const apply = () => (element.style.fontSize = `${size}cqw`)
  const shrink = (min: number) => {
    apply()
    while (size > min && overflows()) {
      size -= 0.5
      apply()
    }
  }
  element.style.whiteSpace = 'nowrap'
  const wraps = element.textContent?.trim().includes(' ')
  shrink(wraps ? 10 : 6)
  if (wraps && overflows()) {
    element.style.whiteSpace = 'normal'
    size = 11
    shrink(6)
  }
}

/** Cenário animado: céu nas cores do tipo, partículas, o Pokémon respirando e o texto em destaque. */
export default function PokemonArt({ art, name }: { art: Extract<CardArt, { type: 'pokemon' }>; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [first = 0, second] = art.types
  const species = pokemonLabel(art.species)
  const label = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const element = label.current
    if (!element) return
    fitText(element)
    // a largura muda quando a fonte termina de carregar
    document.fonts.ready.then(() => fitText(element))
  }, [name])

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
      <span className="pk-mark" style={{ fontSize: `${Math.min(17, 145 / species.length)}cqw` }} aria-hidden>
        {species}
      </span>
      <i className="pk-hill pk-a" />
      <i className="pk-hill pk-b" />
      <i className="pk-ring" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pk-sprite" src={spriteUrl(art.id)} alt="" draggable={false} referrerPolicy="no-referrer"
        onError={(e) => {
          const image = e.currentTarget
          if (image.src === artworkUrl(art.id)) return
          image.style.imageRendering = 'auto'
          image.src = artworkUrl(art.id)
        }}
      />
      <canvas ref={canvas} aria-hidden />
      <strong ref={label} className="pk-text">
        {name}
      </strong>
    </div>
  )
}
