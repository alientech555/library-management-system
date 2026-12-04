/**
 * API client for the Library backend.
 * Centralizes fetch calls so components never deal with raw HTTP.
 */

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  console.warn('⚠️  VITE_API_URL is not set. API calls will fail.');
}

/**
 * Generic fetch wrapper with error handling.
 * Throws a descriptive Error on non-2xx responses so callers can catch uniformly.
 */
async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return res.json();
}

/**
 * Build query string from an object, dropping undefined/null values.
 */
function buildQuery(params) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (entries.length === 0) return '';
  return '?' + new URLSearchParams(entries).toString();
}

/**
 * GET /books with optional filters.
 * Returns { items: Book[], meta: { total, page, limit, totalPages } }
 */
export async function fetchBooks({ genreId, search, page, limit, sort } = {}) {
  const query = buildQuery({ genreId, search, page, limit, sort });
  return request(`/books${query}`);
}

/**
 * GET /books/:id
 */
export async function fetchBook(id) {
  return request(`/books/${id}`);
}

/**
 * GET /genres
 */
export async function fetchGenres() {
  return request('/genres');
}