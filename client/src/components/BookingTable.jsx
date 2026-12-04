const STATUS_BADGE = {
  PENDING:   'badge-neutral',
  CONFIRMED: 'badge-success',
  CANCELLED: 'badge-danger',
};

export default function BookingTable({ bookings }) {
  if (bookings.length === 0) {
    return <p className="muted">No bookings yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Patron</th>
            <th>Space</th>
            <th>Date</th>
            <th>Time</th>
            <th>Notes</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.user?.name}</td>
              <td>{b.space?.name}</td>
              <td>{new Date(b.date).toLocaleDateString()}</td>
              <td>{b.startTime} – {b.endTime}</td>
              <td>{b.notes || '—'}</td>
              <td>
                <span className={`badge ${STATUS_BADGE[b.status]}`}>{b.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}