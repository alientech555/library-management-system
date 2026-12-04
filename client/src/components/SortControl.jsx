/**
 * SortControl
 * Dropdown that lets patrons order the current result set by title or author.
 * Sorting is performed client-side on the already-fetched items — no extra API call.
 */
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'title-asc', label: 'Title A → Z' },
  { value: 'title-desc', label: 'Title Z → A' },
  { value: 'author-asc', label: 'Author A → Z' },
  { value: 'author-desc', label: 'Author Z → A' },
];

export default function SortControl({ value, onChange }) {
  return (
    <div className="sort-control">
      <label htmlFor="sort-select" className="sort-label">Sort by</label>
      <select
        id="sort-select"
        className="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}