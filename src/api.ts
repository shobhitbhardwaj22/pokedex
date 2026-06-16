export type PokemonListItem = {
  name: string;
  url: string;
};

export type PokemonType = {
  slot: number;
  type: { name: string };
};

export type PokemonAbility = {
  ability: { name: string };
};

export type PokemonStats = {
  base_stat: number;
  stat: { name: string };
};

export type PokemonDetail = {
  id: number;
  name: string;
  sprites: Record<string, string | null> & {
    other: {
      'official-artwork': { front_default: string | null };
    };
  };
  types: PokemonType[];
  abilities: PokemonAbility[];
  stats: PokemonStats[];
  height: number;
  weight: number;
  base_experience: number;
};

const BASE_URL = 'https://pokeapi.co/api/v2';

export async function fetchPokemonList(limit = 24, offset = 0) {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!response.ok) {
    throw new Error('Failed to load Pokemon list');
  }
  return await response.json();
}

export async function fetchPokemonDetail(name: string): Promise<PokemonDetail> {
  const response = await fetch(`${BASE_URL}/pokemon/${name}`);
  if (!response.ok) {
    throw new Error('Pokemon detail not found');
  }
  return await response.json();
}

export async function fetchPokemonsWithDetails(limit = 24, offset = 0) {
  const list = await fetchPokemonList(limit, offset);
  const results: PokemonListItem[] = list.results;
  const detailPromises = results.map((item) => fetchPokemonDetail(item.name));
  return await Promise.all(detailPromises);
}
