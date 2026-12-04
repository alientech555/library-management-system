/**
 * BookCardSkeleton
 * Renders a shimmering placeholder that mirrors the BookCard layout.
 * Used while the real data is loading so the page doesn't feel empty.
 */
export default function BookCardSkeleton() {
  return (
    <div className="book-card skeleton" aria-hidden="true">
      <div className="book-cover">
        <div className="book-cover-inner skeleton-pulse" />
      </div>
      <div className="book-info">
        <div className="skeleton-line skeleton-pulse" style={{ width: '80%' }} />
        <div className="skeleton-line skeleton-pulse" style={{ width: '50%' }} />
        <div className="skeleton-line skeleton-pulse short" style={{ width: '30%' }} />
      </div>
    </div>
  );
}