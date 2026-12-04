import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

/**
 * Navbar
 *
 * Displays:
 * - Logo / home link
 * - Reading list count (from ReadingListContext) — updates live as books are added/removed.
 * - Auth-aware actions: "Log in" for guests, user name + "Log out" for authenticated patrons.
 */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useReadingList();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">📚 Library</Link>

        <nav className="navbar-links">
          <Link to="/" className="navbar-link">Browse</Link>
          <Link to="/book-space" className="navbar-link">Book a Space</Link>
        </nav>

        <div className="navbar-actions">
          <Link to="/reading-list" className="navbar-reading-list" aria-label={`Reading list: ${count} books`}>
            <span className="navbar-reading-list-icon">📖</span>
            <span className="navbar-reading-list-count">{count}</span>
          </Link>
            
           
            {isAuthenticated && user?.role === 'LIBRARIAN' && (
            <Link to="/admin" className="navbar-link navbar-admin-link">
                ⚙️ Admin
            </Link>
            )}

            
          {isAuthenticated ? (
            <>
              <span className="navbar-user">Hi, {user.name.split(' ')[0]}</span>
              <button type="button" className="navbar-logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Log in</Link>
              <Link to="/register" className="btn btn-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}