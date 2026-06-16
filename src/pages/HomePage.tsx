import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPokemonsWithDetails, PokemonDetail } from '../api';

const PAGE_SIZE = 24;
const MAX_POKEMON = 100;

function HomePage() {
  const [pokemons, setPokemons] = useState<PokemonDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadPokemons = async (currentOffset: number) => {
    const nextLimit = Math.min(PAGE_SIZE, MAX_POKEMON - currentOffset);
    if (nextLimit <= 0) {
      setHasMore(false);
      return;
    }

    setLoadingMore(true);
    try {
      const data = await fetchPokemonsWithDetails(nextLimit, currentOffset);
      setPokemons((current) => {
        const newIds = new Set(current.map((p) => p.id));
        const uniqueData = data.filter((p) => !newIds.has(p.id));
        return [...current, ...uniqueData].sort((a, b) => a.id - b.id);
      });
      const newOffset = currentOffset + nextLimit;
      setOffset(newOffset);
      setHasMore(newOffset < MAX_POKEMON);
    } catch {
      setError('Unable to load Pokemon list.');
    } finally {
      setLoadingMore(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPokemons(0);
  }, []);

  useEffect(() => {
    if (loading || loadingMore || !hasMore) {
      return;
    }

    const onScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      const triggerHeight = document.documentElement.scrollHeight - 360;
      if (scrollPosition >= triggerHeight) {
        loadPokemons(offset);
      }
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset, hasMore, loading, loadingMore]);

  return (
    <main className="page-grid">
      <section className="hero-panel">
        <div className="hero-copy glass-card">
          <span className="eyebrow">Pokedex</span>
          <h1>Explore the first 100 Pokemon by rank</h1>
          <p>
            Scroll to load more Pokemon. Click any card to open a full detail page with
            alternate artwork, stats, and abilities.
          </p>
        </div>
      </section>

      <section className="pokemon-grid">
        {loading && <div className="status-message">Loading Pokemon roster…</div>}
        {error && <div className="status-message error">{error}</div>}
        {pokemons.map((pokemon) => (
          <Link key={pokemon.id} to={`/pokemon/${pokemon.name}`} className="pokemon-card glass-card">
            <div className="pokemon-card-top">
              <span className="pokemon-rank">#{pokemon.id.toString().padStart(3, '0')}</span>
              <img
                className="pokemon-thumb"
                src={pokemon.sprites.other['official-artwork'].front_default ?? pokemon.sprites.front_default ?? ''}
                alt={pokemon.name}
              />
            </div>
            <div className="pokemon-card-body">
              <h2>{pokemon.name}</h2>
              <div className="type-pill-row">
                {pokemon.types.map((typeItem) => (
                  <span key={typeItem.slot} className={`type-pill type-${typeItem.type.name}`}>
                    {typeItem.type.name}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </section>

      {loadingMore && <div className="status-message">Loading more Pokemon…</div>}
      {!hasMore && !error && <div className="status-message">You’ve reached the first 100 Pokemon.</div>}
    </main>
  );
}

export default HomePage;
