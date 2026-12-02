
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const spaces = [
  'Quiet Study Room',
  'Group Discussion Room',
  'Computer Study Area',
  'Reading Lounge',
];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const today = getLocalDate();

  function handleChange(event) {
    setMessage('');
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setIsError(false);

    if (form.date < today) {
      setIsError(true);
      setMessage('Choose today or a future date.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setIsError(true);
      setMessage('End time must be later than start time.');
      return;
    }

    // The browser converts the selected local date/time to UTC.
    const startAt = new Date(
      `${form.date}T${form.startTime}`
    );

    const endAt = new Date(
      `${form.date}T${form.endTime}`
    );

    if (startAt <= new Date()) {
      setIsError(true);
      setMessage('Your booking must start in the future.');
      return;
    }

    // Supports either common token key.
    const token =
      localStorage.getItem('access_token') ||
      localStorage.getItem('token');

    if (!token) {
      setIsError(true);
      setMessage('Please log in before booking a study space.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/space-bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          space: form.space,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMessage = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;

        throw new Error(
          errorMessage ||
          (response.status === 401
            ? 'Your session has expired. Please log in again.'
            : 'Unable to submit your booking. Please try again.')
        );
      }

      setMessage('Your study space has been booked successfully!');
      setForm({
        space: '',
        date: '',
        startTime: '',
        endTime: '',
      });
    } catch (error) {
      setIsError(true);
      setMessage(
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="booking-page">
        <Link className="back-link" to="/">
          ← Back to the library
        </Link>

        <section className="form-panel booking-panel">
          <span className="section-kicker">LIBRARY FACILITIES</span>

          <h1>Book a study space</h1>

          <p className="form-intro">
            Choose a space and the time that works for you.
          </p>

          {message && (
            <p
              className="form-notice"
              role="status"
              style={{
                color: isError ? '#dc2626' : '#15803d',
              }}
            >
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <label>
              Study space
              <select
                name="space"
                value={form.space}
                onChange={handleChange}
                required
              >
                <option value="">Select a space</option>
                {spaces.map((space) => (
                  <option key={space} value={space}>
                    {space}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                name="date"
                type="date"
                min={today}
                value={form.date}
                onChange={handleChange}
                required
              />
            </label>

            <div className="time-fields">
              <label>
                Start time
                <input
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                End time
                <input
                  name="endTime"
                  type="time"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <button
              className="button button-primary form-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Submitting booking...' : 'Confirm booking'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
