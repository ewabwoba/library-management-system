import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'library-reading-list';
const ReadingListContext = createContext(null);

function readInitialList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book?.id || state.some((item) => String(item.id) === String(book.id))) {
        return state;
      }
      return [...state, book];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.payload));
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    readInitialList,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.error('Could not persist reading list:', error);
    }
  }, [readingList]);

  const value = useMemo(() => ({
    readingList,
    readingListCount: readingList.length,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', payload: book }),
    removeBook: (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  }), [readingList]);

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used inside ReadingListProvider');
  }
  return context;
}
