import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

/**
 * BookCard
 *
 * Now includes an "add to reading list" button that toggles based on
 * whether the book is already in the list. Clicking the button does NOT
 * navigate — only the card's main body does.
 */
export default function BookCard({ book }) {
  const { id, title, author, publishedYear, genre, totalCopies } = book;
  const { addBook, removeBook, hasBook } = useReadingList();
  const inList = hasBook(id);

  const handleToggle = (e) => {
    e.preventDefault(); // prevent navigation from the wrapping <Link>
    e.stopPropagation();
    if (inList) removeBook(id);
    else addBook(book);
  };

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
          <span className="book-copies">{totalCopies} {totalCopies === 1 ? 'copy' : 'copies'}</span>
          <button
            type="button"
            className={`book-card-action ${inList ? 'active' : ''}`}
            onClick={handleToggle}
            aria-label={inList ? `Remove ${title} from reading list` : `Add ${title} to reading list`}
          >
            {inList ? '✓ In list' : '+ Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}