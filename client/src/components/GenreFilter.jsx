import { useEffect, useState } from 'react';
import { fetchGenres } from '../api/books';

/**
 * GenreFilter
 * Loads genres from the backend and renders a row of filter chips.
 * "All" is always the first option and represents the unfiltered state (genreId = undefined).
 */
export default function GenreFilter({ selectedGenreId, onSelect }) {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const data = await fetchGenres();
        if (!cancelled) setGenres(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="genre-filter">Loading genres…</div>;
  if (error) return <div className="genre-filter error">Couldn't load genres</div>;

  return (
    <div className="genre-filter" role="group" aria-label="Filter by genre">
      <button
        type="button"
        className={`genre-chip ${selectedGenreId == null ? 'active' : ''}`}
        onClick={() => onSelect(undefined)}
      >
        All
      </button>
      {genres.map((g) => (
        <button
          key={g.id}
          type="button"
          className={`genre-chip ${selectedGenreId === g.id ? 'active' : ''}`}
          onClick={() => onSelect(g.id)}
        >
          {g.name}
        </button>
      ))}
    </div>
  );
}