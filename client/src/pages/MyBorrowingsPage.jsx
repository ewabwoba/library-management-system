import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { getMyBorrowRequests } from '../services/borrowService.js';
import { getErrorMessage } from '../services/bookService.js';
import '../styles/borrowing.css';

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '-');

export default function MyBorrowingsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyBorrowRequests()
      .then(setRequests)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="catalog-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR ACTIVITY</span>
            <h2>My borrowings</h2>
            <p>Track your requests, due dates and fines.</p>
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {loading && <p>Loading…</p>}

        {!loading && !error && requests.length === 0 && (
          <div className="state-panel">
            <h3>No borrow requests yet</h3>
            <p>Add books to your reading list, then request them from there.</p>
            <Link className="button button-primary" to="/reading-list">Go to reading list</Link>
          </div>
        )}

        <div className="borrow-list">
          {requests.map((request) => (
            <article className="borrow-row" key={request.id}>
              <div>
                <h3>{request.book?.title}</h3>
                <p>by {request.book?.author}</p>
                <p>
                  Requested {formatDate(request.createdAt)}
                  {request.dueDate && <> · Due {formatDate(request.dueDate)}</>}
                  {request.returnedAt && <> · Returned {formatDate(request.returnedAt)}</>}
                </p>
                {request.fineAmount > 0 && (
                  <p className="fine-owed">Fine: {request.fineAmount}</p>
                )}
              </div>
              <span className={`status-badge status-${request.status}`}>{request.status}</span>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
