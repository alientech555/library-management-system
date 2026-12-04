const API_URL = import.meta.env.VITE_API_URL;

/**
 * Merge a guest's local reading list into the authenticated user's account.
 * Called once after successful login/register to preserve the patron's selections.
 */
export async function mergeReadingList(token, bookIds) {
  const res = await fetch(`${API_URL}/reading-list/merge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookIds }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Failed to merge reading list');
  }
  return res.json();
}