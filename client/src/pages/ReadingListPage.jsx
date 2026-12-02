import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import Navbar from '../components/Navbar.jsx';
import { requestBorrow } from '../services/borrowService.js';
import { getErrorMessage } from '../services/bookService.js';
import { getToken } from '../utils/auth.js';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState({ text: '', error: false });
  const navigate = useNavigate();
  const location = useLocation();

  async function handleBorrow(book) {
    if (!getToken()) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setBusyId(book.id);
    setNotice({ text: '', error: false });
    try {
      await requestBorrow(Number(book.id));
      removeBook(book.id); // it is now a borrow request, not just a wish
      setNotice({
        text: `Request sent for "${book.title}". Track it under My borrowings.`,
        error: false,
      });
    } catch (error) {
      setNotice({ text: getErrorMessage(error), error: true });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="catalog-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR SAVED BOOKS</span>
            <h2>Reading list</h2>
            <p>{readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved</p>
          </div>
          {readingList.length > 0 && (
            <button className="button button-secondary" onClick={clearList}>Clear list</button>
          )}
        </div>

        {notice.text && (
          <p
            className="form-notice"
            role="status"
            style={{ color: notice.error ? '#dc2626' : '#15803d' }}
          >
            {notice.text}{' '}
            {!notice.error && <Link to="/my-borrowings">View my borrowings</Link>}
          </p>
        )}

        {readingList.length === 0 ? (
          <div className="state-panel">
            <h3>Your reading list is empty</h3>
            <p>Explore the collection and add books you would like to read.</p>
            <Link className="button button-primary" to="/">Explore books</Link>
          </div>
        ) : (
          <div className="saved-book-list">
            {readingList.map((book) => (
              <article className="saved-book-row" key={book.id}>
                <div>
                  <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
                  <p>by {book.author || 'Unknown author'}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="button button-primary"
                    disabled={busyId === book.id}
                    onClick={() => handleBorrow(book)}
                  >
                    {busyId === book.id ? 'Requesting…' : 'Request to borrow'}
                  </button>
                  <button className="button button-secondary"
                    onClick={() => removeBook(book.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
