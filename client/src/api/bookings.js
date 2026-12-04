const API_URL = import.meta.env.VITE_API_URL;

async function authedRequest(path, token, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function createBooking(token, dto) {
  return authedRequest('/bookings', token, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function fetchMyBookings(token) {
  return authedRequest('/bookings', token);
}