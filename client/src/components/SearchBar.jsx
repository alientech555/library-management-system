import { useState, useEffect, useRef } from 'react';

/**
 * SearchBar
 * Controlled input that debounces user typing before invoking onSearch.
 *
 * Why debounce? Without it, every keystroke fires a network request.
 * With a 300ms debounce, we wait until the user pauses before hitting the API,
 * dramatically reducing load and providing a smoother UX.
 *
 * The cleanup function in useEffect is critical: without it, a stale setTimeout
 * would still fire after the component unmounts or after a new keystroke,
 * causing race conditions where an older query overwrites a newer one.
 */
export default function SearchBar({ onSearch, initialValue = '', placeholder = 'Search by title or author...' }) {
  const [value, setValue] = useState(initialValue);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Skip the initial mount — we don't want to fire onSearch with the empty string
    // before the user has typed anything.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      onSearch(value);
    }, 300);

    return () => clearTimeout(timer);
  }, [value, onSearch]);

  return (
    <div className="search-bar">
      <span className="search-icon" aria-hidden="true">🔍</span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="search-input"
        aria-label="Search books"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={() => setValue('')}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}