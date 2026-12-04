import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../api/bookings';
import { useEffect, useState } from 'react';
import { fetchSpaces } from '../api/spaces'; // new client

/**
 * Available library spaces.
 * In a real system these would come from GET /spaces; hard-coded here for clarity.
 */
const SPACES = [
  { id: 'study-a',    name: 'Study Room A (2 people)' },
  { id: 'study-b',    name: 'Study Room B (4 people)' },
  { id: 'conference', name: 'Conference Room (10 people)' },
  { id: 'quiet',      name: 'Quiet Reading Nook' },
];

const [spaces, setSpaces] = useState([]);
useEffect(() => {
  fetchSpaces().then(setSpaces).catch(console.error);
}, []);

/**
 * SpaceBookingPage
 *
 * A controlled form that collects:
 *   - space      (dropdown)
 *   - date       (date input)
 *   - startTime  (time input)
 *   - endTime    (time input)
 *
 * On submit, POSTs to /bookings with the JWT from AuthContext.
 * The entire page is wrapped in <ProtectedRoute> in App.jsx, so we're
 * guaranteed to have a token here — but we still read it from context
 * to keep the data flow explicit.
 */
export default function SpaceBookingPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [space, setSpace] = useState(SPACES[0].id);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    setLoading(true);
    try {
      await createBooking(token, { space, date, startTime, endTime, notes });
      setSuccess('Space booked successfully!');
      // Reset form for another booking.
      setNotes('');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  // Minimum selectable date is today.
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="booking-page">
      <div className="booking-card">
        <h1>Book a Space</h1>
        <p className="booking-subtitle">Reserve a study room or reading nook at the library.</p>

        <form onSubmit={handleSubmit} className="booking-form">
          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

            <select value={space} onChange={(e) => setSpace(Number(e.target.value))} required>
            {spaces.map((s) => (
                <option key={s.id} value={s.id}>
                {s.name} (capacity {s.capacity})
                </option>
            ))}
            </select>
            
          <label className="field">
            <span>Space</span>
            <select value={space} onChange={(e) => setSpace(e.target.value)} required>
              {SPACES.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Date</span>
            <input
              type="date"
              required
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Start time</span>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </label>
            <label className="field">
              <span>End time</span>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span>Notes (optional)</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Need power outlets for laptop"
              rows={3}
            />
          </label>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Booking…' : 'Confirm booking'}
          </button>
        </form>
      </div>
    </div>
  );
}