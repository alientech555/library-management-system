import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute
 *
 * Gate that only renders children when the patron is authenticated.
 * Otherwise, it redirects to /login while preserving the intended destination
 * in location.state — so after login we can bounce them back to where they
 * were trying to go (e.g. the space booking page).
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}