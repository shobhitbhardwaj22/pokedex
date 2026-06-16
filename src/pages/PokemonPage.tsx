import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { fetchPokemonDetail, PokemonDetail } from '../api';

function PokemonPage() {
  const { name } = useParams<{ name: string }>();
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!name) return;
    fetchPokemonDetail(name)
      .then(setPokemon)
      .catch(() => setError('Could not load this Pokemon.'))
      .finally(() => setLoading(false));
  }, [name]);

  const sprites = pokemon
    ? [
        { label: 'Artwork', src: pokemon.sprites.other['official-artwork'].front_default },
        { label: 'Front', src: pokemon.sprites.front_default },
        { label: 'Back', src: pokemon.sprites.back_default },
        { label: 'Shiny Front', src: pokemon.sprites.front_shiny },
        { label: 'Shiny Back', src: pokemon.sprites.back_shiny }
      ]
    : [];

  return (
    <main className="detail-page">
      <div className="detail-header glass-card">
        <button type="button" className="back-button" onClick={() => navigate(-1)}>
          ← Back to roster
        </button>
        <Link to="/" className="title-link">
          <h1>{pokemon ? pokemon.name : 'Pokemon Detail'}</h1>
          <span className="subtitle">Rank #{pokemon?.id.toString().padStart(3, '0')}</span>
        </Link>
      </div>

      {loading && <div className="status-message">Loading Pokemon profile…</div>}
      {error && <div className="status-message error">{error}</div>}

      {pokemon && (
        <section className="detail-grid">
          <div className="detail-card glass-card highlight-card">
            <img
              className="detail-main-image"
              src={pokemon.sprites.other['official-artwork'].front_default ?? pokemon.sprites.front_default ?? ''}
              alt={pokemon.name}
            />
            <div className="detail-info">
              <div className="type-pill-row">
                {pokemon.types.map((typeItem) => (
                  <span key={typeItem.slot} className={`type-pill type-${typeItem.type.name}`}>
                    {typeItem.type.name}
                  </span>
                ))}
              </div>
              <div className="stat-block">
                <div>
                  <strong>Height:</strong> {pokemon.height / 10} m
                </div>
                <div>
                  <strong>Weight:</strong> {pokemon.weight / 10} kg
                </div>
                <div>
                  <strong>XP:</strong> {pokemon.base_experience}
                </div>
              </div>
            </div>
          </div>

          <div className="detail-card glass-card">
            <h2>Abilities</h2>
            <ul className="ability-list">
              {pokemon.abilities.map((abilityItem) => (
                <li key={abilityItem.ability.name}>{abilityItem.ability.name}</li>
              ))}
            </ul>
            <h2>Stats</h2>
            <div className="stat-grid">
              {pokemon.stats.map((stat) => (
                <div key={stat.stat.name} className="stat-item">
                  <span>{stat.stat.name}</span>
                  <strong>{stat.base_stat}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-card glass-card image-gallery">
            <h2>Other pictures</h2>
            <div className="gallery-grid">
              {sprites.map(
                (sprite) =>
                  sprite.src && (
                    <div key={sprite.label} className="gallery-item">
                      <img src={sprite.src} alt={`${pokemon.name} ${sprite.label}`} />
                      <span>{sprite.label}</span>
                    </div>
                  )
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default PokemonPage;
