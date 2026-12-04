import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { mergeReadingList } from '../api/readingList';

const STORAGE_KEY = 'library_reading_list';

// --- Action types ---
const ADD_BOOK      = 'ADD_BOOK';
const REMOVE_BOOK   = 'REMOVE_BOOK';
const CLEAR_LIST    = 'CLEAR_LIST';
const HYDRATE       = 'HYDRATE';       // restore from localStorage on mount
const MERGE_PENDING = 'MERGE_PENDING'; // mark that we need to flush to server

// --- Reducer ---
function reducer(state, action) {
  switch (action.type) {
    case ADD_BOOK: {
      if (state.items.some((b) => b.id === action.book.id)) return state;
      return { ...state, items: [...state.items, action.book] };
    }
    case REMOVE_BOOK:
      return { ...state, items: state.items.filter((b) => b.id !== action.bookId) };
    case CLEAR_LIST:
      return { ...state, items: [] };
    case HYDRATE:
      return { ...state, items: action.items };
    case MERGE_PENDING:
      return { ...state, pendingMerge: true };
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

/**
 * ReadingListProvider
 *
 * Responsibilities:
 * 1. Maintain the patron's reading list in React state.
 * 2. Persist every change to localStorage (so it survives refresh / guest sessions).
 * 3. On login, merge the guest list into the user's server-side account, then clear local.
 *
 * The merge-on-login stretch task is the interesting bit:
 * - A guest browses and adds books → list lives in localStorage.
 * - Guest logs in → AuthContext fires a "login" event.
 * - This provider listens for auth changes; when a user logs in AND there's a local list,
 *   it POSTs the book IDs to /reading-list/merge, then clears localStorage.
 * - Result: the patron's selections follow them into their account, seamlessly.
 */
export function ReadingListProvider({ children }) {
  const { user, token, isAuthenticated } = useAuth();
  const [state, dispatch] = useReducer(reducer, { items: [], pendingMerge: false });

  // 1. Hydrate from localStorage on first mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const items = JSON.parse(raw);
        if (Array.isArray(items)) dispatch({ type: HYDRATE, items });
      }
    } catch {
      // Corrupted data — start fresh.
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // 2. Persist every state change back to localStorage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

  // 3. Stretch: merge local list into account on login.
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    if (state.items.length === 0) return;
    if (state.pendingMerge) return; // already merging or merged

    dispatch({ type: MERGE_PENDING });

    const bookIds = state.items.map((b) => b.id);
    mergeReadingList(token, bookIds)
      .then(() => {
        // Server now owns the list — clear the local copy.
        dispatch({ type: CLEAR_LIST });
      })
      .catch((err) => {
        console.error('Failed to merge reading list:', err);
        // Leave the local list intact so the patron can retry later.
      });
  }, [isAuthenticated, token, state.items.length, state.pendingMerge]);

  // --- Public API ---
  const addBook    = useCallback((book) => dispatch({ type: ADD_BOOK,    book }), []);
  const removeBook = useCallback((id)  => dispatch({ type: REMOVE_BOOK, bookId: id }), []);
  const clearList  = useCallback(()    => dispatch({ type: CLEAR_LIST }), []);
  const hasBook    = useCallback((id)  => state.items.some((b) => b.id === id), [state.items]);

  const value = {
    items: state.items,
    count: state.items.length,
    addBook,
    removeBook,
    clearList,
    hasBook,
  };

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used within <ReadingListProvider>');
  return ctx;
}