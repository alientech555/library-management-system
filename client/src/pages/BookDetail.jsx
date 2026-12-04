import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchBook } from '../api/books';

/**
 * BookDetail
 * Reads the book id from the URL via useParams() and fetches the full record.
 *
 * Handles loading, error, and not-found states explicitly so the patron
 * never sees a blank screen or a cryptic stack trace.
 */
export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchBook(id);
        if (!cancelled) setBook(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load book');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="book-detail skeleton-detail">
        <div className="skeleton-line skeleton-pulse" style={{ width: '60%', height: '2rem' }} />
        <div className="skeleton-line skeleton-pulse" style={{ width: '30%' }} />
        <div className="skeleton-line skeleton-pulse" style={{ width: '100%', height: '10rem' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state error-state">
        <span className="empty-icon">⚠️</span>
        <h3>Couldn't load this book</h3>
        <p>{error}</p>
        <Link to="/" className="btn">← Back to catalog</Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📭</span>
        <h3>Book not found</h3>
        <p>The book you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="btn">← Back to catalog</Link>
      </div>
    );
  }

  const { title, author, isbn, publishedYear, pageCount, summary, totalCopies, genre, reviews } = book;
  const averageRating = reviews?.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <article className="book-detail">
      <button type="button" className="back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="detail-layout">
        <div className="detail-cover">
          <div className="detail-cover-inner">
            <span className="book-cover-icon large">📖</span>
          </div>
        </div>

        <div className="detail-info">
          <h1 className="detail-title">{title}</h1>
          <p className="detail-author">by {author}</p>

          {genre && (
            <Link to={`/?genreId=${genre.id}`} className="detail-genre">
              {genre.name}
            </Link>
          )}

          <dl className="detail-meta">
            {isbn && (
              <>
                <dt>ISBN</dt>
                <dd>{isbn}</dd>
              </>
            )}
            {publishedYear && (
              <>
                <dt>Published</dt>
                <dd>{publishedYear}</dd>
              </>
            )}
            {pageCount && (
              <>
                <dt>Pages</dt>
                <dd>{pageCount}</dd>
              </>
            )}
            <dt>Available copies</dt>
            <dd>{totalCopies}</dd>
            {averageRating && (
              <>
                <dt>Average rating</dt>
                <dd>⭐ {averageRating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</dd>
              </>
            )}
          </dl>

          {summary && (
            <section className="detail-summary">
              <h2>Summary</h2>
              <p>{summary}</p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}