import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAllBorrowRequests, fetchAllBookings } from '../api/admin';
import BorrowRequestTable from '../components/BorrowRequestTable';
import BookingTable from '../components/BookingTable';

/**
 * AdminDashboard
 *
 * Librarian-only page that surfaces two tables:
 *   1. All borrow requests, with inline status-transition actions.
 *   2. All bookings across every space.
 *
 * The page auto-refreshes after any status change so the librarian always
 * sees the latest state without a manual reload.
 */
export default function AdminDashboard() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('requests');

  const load = async () => {
    try {
      setLoading(true);
      const [r, b] = await Promise.all([
        fetchAllBorrowRequests(token),
        fetchAllBookings(token),
      ]);
      setRequests(Array.isArray(r) ? r : []);
      setBookings(Array.isArray(b) ? b : []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  if (loading) {
    return (
      <div className="admin-page">
        <h1>Admin Dashboard</h1>
        <p className="muted">Loading library operations…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <h1>Admin Dashboard</h1>
        <div className="auth-error">{error}</div>
        <button className="btn" onClick={load}>Retry</button>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <p className="muted">Manage borrows and bookings across the library.</p>
      </header>

      <nav className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          Borrow Requests ({requests.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Bookings ({bookings.length})
        </button>
      </nav>

      {activeTab === 'requests' ? (
        <BorrowRequestTable requests={requests} token={token} onMutated={load} />
      ) : (
        <BookingTable bookings={bookings} />
      )}
    </div>
  );
}