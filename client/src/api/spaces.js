const API_URL = import.meta.env.VITE_API_URL;

export async function fetchSpaces() {
  const res = await fetch(`${API_URL}/spaces`);
  if (!res.ok) throw new Error('Failed to load spaces');
  return res.json();
}