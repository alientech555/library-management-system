import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'library_auth_token';
const USER_KEY  = 'library_auth_user';

/**
 * AuthProvider
 * Owns the authenticated user and JWT token.
 *
 * Why a context rather than just reading localStorage directly?
 * - Single source of truth: Navbar, ProtectedRoute, and pages all read the same state.
 * - Reactivity: when login() is called, every consumer re-renders automatically.
 * - Testability: the auth logic is isolated and mockable.
 */
export function AuthProvider({ children }) {
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  // Keep localStorage in sync with state — the "persisted auth" pattern.
  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else       localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else      localStorage.removeItem(USER_KEY);
  }, [user]);

  const login = useCallback((authResponse) => {
    setToken(authResponse.token);
    setUser(authResponse.user);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}