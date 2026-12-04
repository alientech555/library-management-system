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

export async function fetchAllBorrowRequests(token) {
  return authedRequest('/borrow-requests', token);
}

export async function updateBorrowRequestStatus(token, id, data) {
  return authedRequest(`/borrow-requests/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function fetchAllBookings(token) {
  return authedRequest('/bookings', token);
}