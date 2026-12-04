import { useState, useCallback } from 'react';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import SortControl from '../components/SortControl';
import BookGrid from '../components/BookGrid';

/**
 * HomePage
 * The patron-facing catalog landing page.
 *
 * Holds the shared filter state (genreId, search, sort) and passes it down
 * to the filter controls and the BookGrid. Keeping state here — rather than
 * inside BookGrid — ensures that changing a filter doesn't unmount the grid
 * and lose scroll position, and that all controls stay in sync.
 */
export default function HomePage() {
  const [genreId, setGenreId] = useState(undefined);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  // Memoize the search handler so BookGrid's useEffect dependency array stays stable.
  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <h1>Discover your next great read</h1>
        <p>Browse our catalog of books across every genre.</p>
      </section>

      <section className="filters">
        <SearchBar onSearch={handleSearch} />
        <div className="filter-row">
          <GenreFilter selectedGenreId={genreId} onSelect={setGenreId} />
          <SortControl value={sort} onChange={setSort} />
        </div>
      </section>

      <section className="results">
        <BookGrid genreId={genreId} search={search} sort={sort} />
      </section>
    </div>
  );
}