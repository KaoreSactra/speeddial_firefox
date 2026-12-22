// Dados do modo Pokémon, vindos da PokeAPI. O card guarda número e tipos; o sprite é carregado pela URL.
const API = 'https://pokeapi.co/api/v2'

// Mesma ordem dos tipos usada pelas partículas e cores.
const TYPES = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy']

export const TYPE_COLORS = ['#9a9a8e', '#c93a3a', '#6fa8e8', '#a54cc2', '#cf9a2a', '#b59f3a', '#98b51f', '#8459bd', '#7d8fb0', '#ef7f22', '#2c8ee8', '#4cae4f', '#e5bd12', '#e0336f', '#25c2d6', '#7047d6', '#8a6a7e', '#e86cbc']

export const spriteUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

/** Para formas sem sprite em pixel (algumas megas novas). */
export const artworkUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`

const REGIONS: Record<string, string> = { alola: 'de Alola', galar: 'de Galar', hisui: 'de Hisui', paldea: 'de Paldea' }
// nomes em português; os demais saem do próprio nome na PokeAPI
const NAMES: Record<string, string> = {
  'lycanroc-midday': 'Lycanroc Diurno',
  'lycanroc-midnight': 'Lycanroc Noturno',
  'lycanroc-dusk': 'Lycanroc Crepúsculo',
}

const slug = (text: string) => text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, '-')

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** "charizard-mega-x" → "Mega Charizard X"; "vulpix-alola" → "Vulpix de Alola". */
export function pokemonLabel(name: string) {
  if (name in NAMES) return NAMES[name]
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

/** Todas as espécies e, depois delas, as formas alternativas. */
export async function listPokemon(): Promise<string[]> {
  type List = { results: { name: string; url: string }[] }
  const [species, all] = await Promise.all([getJson<List>('pokemon-species?limit=2000'), getJson<List>('pokemon?limit=2000')])
  // na PokeAPI as formas alternativas têm id acima de 10000; ficam de fora os Pikachu de boné, os totem e as sem imagem
  const forms = all.results.filter((r) => Number(r.url.split('/').at(-2)) > 10000 && !/-(cap|totem)(-|$)|-(limited-build|swimming-build|aquatic-mode|low-power-mode)$/.test(r.name)).map((r) => r.name)
  return [...species.results.map((r) => r.name), ...forms]
}

/** Aceita nome, número da Pokédex ou o nome de uma forma ("charizard-mega-x", "lycanroc crepúsculo"). */
export async function findPokemon(query: string, signal?: AbortSignal) {
  const typed = slug(query)
  const key = encodeURIComponent(Object.keys(NAMES).find((n) => slug(NAMES[n]) === typed) ?? typed)
  type Detail = { id: number; name: string; types: { type: { name: string } }[] }
  // a espécie resolve nomes como "deoxys"; as formas só existem em /pokemon
  const species = await getJson<{ id: number; name: string }>(`pokemon-species/${key}`, signal).catch(() => null)
  const data = await getJson<Detail>(`pokemon/${species?.id ?? key}`, signal)
  return { id: data.id, species: species?.name ?? data.name, types: data.types.map((t) => Math.max(0, TYPES.indexOf(t.type.name))) }
}