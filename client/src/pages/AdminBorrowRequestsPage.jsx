import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { getAllBorrowRequests, updateBorrowStatus } from '../services/borrowService.js';
import { getErrorMessage } from '../services/bookService.js';
import '../styles/borrowing.css';

const STATUSES = ['PENDING', 'APPROVED', 'BORROWED', 'RETURNED', 'REJECTED'];

// Mirrors the transitions the API allows
const ACTIONS = {
  PENDING: [
    { label: 'Approve', status: 'APPROVED', primary: true },
    { label: 'Reject', status: 'REJECTED' },
  ],
  APPROVED: [
    { label: 'Mark borrowed', status: 'BORROWED', primary: true },
    { label: 'Reject', status: 'REJECTED' },
  ],
  BORROWED: [{ label: 'Mark returned', status: 'RETURNED', primary: true }],
  RETURNED: [],
  REJECTED: [],
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '-');

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRequests(await getAllBorrowRequests(filter));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  async function changeStatus(id, status) {
    setBusyId(id);
    setError('');
    try {
      const updated = await updateBorrowStatus(id, status);
      setRequests((current) => current.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(getErrorMessage(err));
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
            <span className="section-kicker">LIBRARIAN</span>
            <h2>Borrow requests</h2>
            <p>Approve requests, hand out books and record returns.</p>
          </div>
        </div>

        <label className="borrow-filter">
          Status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All</option>
            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        {loading && <p>Loading…</p>}
        {!loading && requests.length === 0 && <p>No requests found.</p>}

        <div className="borrow-list">
          {requests.map((request) => (
            <article className="borrow-row" key={request.id}>
              <div>
                <h3>{request.book?.title}</h3>
                <p>{request.user?.name} · {request.user?.email}</p>
                <p>
                  Requested {formatDate(request.createdAt)}
                  {request.dueDate && <> · Due {formatDate(request.dueDate)}</>}
                  {request.returnedAt && <> · Returned {formatDate(request.returnedAt)}</>}
                </p>
                {request.fineAmount > 0 && (
                  <p className="fine-owed">Fine: {request.fineAmount}</p>
                )}
              </div>
              <div className="borrow-actions">
                <span className={`status-badge status-${request.status}`}>{request.status}</span>
                {ACTIONS[request.status].map((action) => (
                  <button
                    key={action.status}
                    className={`button ${action.primary ? 'button-primary' : 'button-secondary'}`}
                    disabled={busyId === request.id}
                    onClick={() => changeStatus(request.id, action.status)}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
