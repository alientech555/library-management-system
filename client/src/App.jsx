import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

/**
 * App
 * Root component defining the two primary routes:
 *   - /           → HomePage (catalog grid with filters)
 *   - /books/:id  → BookDetail (single book view)
 */
export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <Link to="/" className="logo">
            📚 Library Catalog
          </Link>
          <nav>
            <Link to="/" className="nav-link">Browse</Link>
          </nav>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
          </Routes>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>© {new Date().getFullYear()} Library Management System</p>
        </div>
      </footer>
    </div>
  );
}