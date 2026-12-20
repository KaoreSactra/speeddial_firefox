// Dados do modo Pokémon, vindos da PokeAPI. O card guarda número e tipos; o sprite é carregado pela URL.
const API = 'https://pokeapi.co/api/v2'

// Mesma ordem dos tipos usada pelas partículas e cores.
const TYPES = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy']

export const TYPE_COLORS = ['#9a9a8e', '#c93a3a', '#6fa8e8', '#a54cc2', '#cf9a2a', '#b59f3a', '#98b51f', '#8459bd', '#7d8fb0', '#ef7f22', '#2c8ee8', '#4cae4f', '#e5bd12', '#e0336f', '#25c2d6', '#7047d6', '#8a6a7e', '#e86cbc']

export const spriteUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

export async function listPokemon(): Promise<string[]> {
  const res = await fetch(`${API}/pokemon-species?limit=2000`)
  if (!res.ok) throw new Error(String(res.status))
  const data: { results: { name: string }[] } = await res.json()
  return data.results.map((r) => r.name)
}

/** Aceita nome ou número da Pokédex. */
export async function findPokemon(query: string, signal?: AbortSignal) {
  const key = encodeURIComponent(query.trim().toLowerCase())
  const res = await fetch(`${API}/pokemon-species/${key}`, { signal })
  if (!res.ok) throw new Error(String(res.status))
  const species: { id: number; name: string } = await res.json()
  const detail = await fetch(`${API}/pokemon/${species.id}`, { signal })
  if (!detail.ok) throw new Error(String(detail.status))
  const data: { types: { type: { name: string } }[] } = await detail.json()
  return { id: species.id, species: species.name, types: data.types.map((t) => Math.max(0, TYPES.indexOf(t.type.name))) }
}
