import { Link } from 'react-router-dom';

/**
 * BookCard
 * Renders a single book as a clickable tile linking to its detail page.
 *
 * The parent (BookGrid) must pass `key={book.id}` when mapping — React uses it
 * to efficiently reconcile the list when filters change.
 */
export default function BookCard({ book }) {
  const { id, title, author, isbn, publishedYear, pageCount, genre, totalCopies } = book;

  return (
    <Link to={`/books/${id}`} className="book-card" aria-label={`View details for ${title}`}>
      <div className="book-cover">
        <div className="book-cover-inner">
          <span className="book-cover-icon">📖</span>
        </div>
      </div>
      <div className="book-info">
        <h3 className="book-title">{title}</h3>
        <p className="book-author">by {author}</p>
        <div className="book-meta">
          {genre && <span className="book-genre">{genre.name}</span>}
          {publishedYear && <span className="book-year">{publishedYear}</span>}
        </div>
        <div className="book-footer">
          {pageCount && <span>{pageCount} pages</span>}
          <span className="book-copies">{totalCopies} {totalCopies === 1 ? 'copy' : 'copies'}</span>
        </div>
      </div>
    </Link>
  );
}