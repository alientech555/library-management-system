import { useEffect, useState, useCallback } from 'react';
import { fetchBooks } from '../api/books';
import BookCard from './BookCard';
import BookCardSkeleton from './BookCardSkeleton';

/**
 * BookGrid
 * Fetches books from GET /books with the supplied filters, then renders them.
 *
 * Owns all data-fetching state (loading, error, empty) so the parent
 * (HomePage) only needs to manage filter state.
 *
 * Dependencies in the useEffect ensure a re-fetch whenever any filter changes.
 */
export default function BookGrid({ genreId, search, sort }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchBooks({ genreId, search, limit: 50 });
      setBooks(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message || 'Failed to load books');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [genreId, search]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  // Client-side sort (stretch) — applied after fetch so we don't need backend changes.
  const sortedBooks = applySort(books, sort);

  // --- Render branches ---

  if (loading) {
    return (
      <div className="book-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state error-state">
        <span className="empty-icon">⚠️</span>
        <h3>Something went wrong</h3>
        <p>{error}</p>
        <button type="button" className="btn" onClick={loadBooks}>Try again</button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📭</span>
        <h3>No books found</h3>
        <p>
          {search || genreId != null
            ? 'Try adjusting your filters or search term.'
            : 'The catalog is empty — check back soon!'}
        </p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

/**
 * Apply client-side sort to an already-fetched array.
 * Pure function — never mutates the input.
 */
function applySort(books, sort) {
  if (!sort || sort === 'newest') return books;

  const copy = [...books];
  switch (sort) {
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'title-desc':
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case 'author-asc':
      return copy.sort((a, b) => a.author.localeCompare(b.author));
    case 'author-desc':
      return copy.sort((a, b) => b.author.localeCompare(a.author));
    default:
      return copy;
  }
}