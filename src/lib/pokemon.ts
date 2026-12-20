// Dados do modo Pokémon, vindos da PokeAPI. O card guarda número e tipos; o sprite é carregado pela URL.
const API = 'https://pokeapi.co/api/v2'

// Mesma ordem dos tipos usada pelas partículas e cores.
const TYPES = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy']

export const TYPE_COLORS = ['#9a9a8e', '#c93a3a', '#6fa8e8', '#a54cc2', '#cf9a2a', '#b59f3a', '#98b51f', '#8459bd', '#7d8fb0', '#ef7f22', '#2c8ee8', '#4cae4f', '#e5bd12', '#e0336f', '#25c2d6', '#7047d6', '#8a6a7e', '#e86cbc']

export const spriteUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

/** Para formas sem sprite em pixel (algumas megas novas). */
export const artworkUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`

const REGIONS: Record<string, string> = { alola: 'de Alola', galar: 'de Galar', hisui: 'de Hisui', paldea: 'de Paldea' }
// megas, Gigantamax e formas regionais (sem os Pikachu de boné e os totem)
const SPECIAL_FORM = /-(mega|gmax|alola|galar|hisui|paldea)(-|$)/

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** "charizard-mega-x" → "Mega Charizard X"; "vulpix-alola" → "Vulpix de Alola". */
export function pokemonLabel(name: string) {
  const parts = name.split('-')
  const region = parts.find((p) => p in REGIONS)
  const words = parts.filter((p) => p !== 'mega' && p !== 'gmax' && p !== region).map(capitalize)
  return [parts.includes('mega') && 'Mega', ...words, region && REGIONS[region], parts.includes('gmax') && 'Gigantamax'].filter(Boolean).join(' ')
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}/${path}`, { signal })
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

/** Todas as espécies e, depois delas, as formas especiais. */
export async function listPokemon(): Promise<string[]> {
  type List = { results: { name: string }[] }
  const [species, all] = await Promise.all([getJson<List>('pokemon-species?limit=2000'), getJson<List>('pokemon?limit=2000')])
  const forms = all.results.map((r) => r.name).filter((n) => SPECIAL_FORM.test(n) && !/-(cap|totem)(-|$)/.test(n))
  return [...species.results.map((r) => r.name), ...forms]
}

/** Aceita nome, número da Pokédex ou o nome de uma forma ("charizard-mega-x"). */
export async function findPokemon(query: string, signal?: AbortSignal) {
  const key = encodeURIComponent(query.trim().toLowerCase().replace(/\s+/g, '-'))
  type Detail = { id: number; name: string; types: { type: { name: string } }[] }
  // a espécie resolve nomes como "deoxys"; as formas só existem em /pokemon
  const species = await getJson<{ id: number; name: string }>(`pokemon-species/${key}`, signal).catch(() => null)
  const data = await getJson<Detail>(`pokemon/${species?.id ?? key}`, signal)
  return { id: data.id, species: species?.name ?? data.name, types: data.types.map((t) => Math.max(0, TYPES.indexOf(t.type.name))) }
}
