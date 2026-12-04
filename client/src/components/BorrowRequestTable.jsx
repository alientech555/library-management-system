import { useState } from 'react';
import { updateBorrowRequestStatus } from '../api/admin';

/**
 * Legal status transitions — mirrors the backend state machine so the UI
 * only offers valid next actions. Prevents the librarian from clicking
 * something the server would reject.
 */
const NEXT_ACTIONS = {
  PENDING:  [
    { status: 'APPROVED', label: 'Approve',  variant: 'success' },
    { status: 'REJECTED', label: 'Reject',   variant: 'danger'  },
  ],
  APPROVED: [
    { status: 'BORROWED', label: 'Mark Borrowed', variant: 'primary' },
    { status: 'REJECTED', label: 'Reject',        variant: 'danger'  },
  ],
  BORROWED: [
    { status: 'RETURNED', label: 'Mark Returned', variant: 'primary' },
  ],
  RETURNED: [],
  REJECTED: [],
};

const STATUS_BADGE = {
  PENDING:  'badge-neutral',
  APPROVED: 'badge-info',
  BORROWED: 'badge-warning',
  RETURNED: 'badge-success',
  REJECTED: 'badge-danger',
};

export default function BorrowRequestTable({ requests, token, onMutated }) {
  const [busyId, setBusyId] = useState(null);

  const handleAction = async (id, status) => {
    setBusyId(id);
    try {
      await updateBorrowRequestStatus(token, id, { status });
      onMutated();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (requests.length === 0) {
    return <p className="muted">No borrow requests yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Patron</th>
            <th>Book</th>
            <th>Due date</th>
            <th>Return date</th>
            <th>Fine</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const actions = NEXT_ACTIONS[r.status] || [];
            return (
              <tr key={r.id}>
                <td>{r.user?.name}</td>
                <td>
                  <strong>{r.book?.title}</strong>
                  <div className="muted small">{r.book?.author}</div>
                </td>
                <td>{new Date(r.dueDate).toLocaleDateString()}</td>
                <td>{r.returnDate ? new Date(r.returnDate).toLocaleDateString() : '—'}</td>
                <td>{r.fineAmount > 0 ? `$${r.fineAmount.toFixed(2)}` : '—'}</td>
                <td>
                  <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span>
                </td>
                <td>
                  {actions.length === 0 ? (
                    <span className="muted small">—</span>
                  ) : (
                    <div className="action-row">
                      {actions.map((a) => (
                        <button
                          key={a.status}
                          type="button"
                          className={`btn btn-sm btn-${a.variant}`}
                          disabled={busyId === r.id}
                          onClick={() => handleAction(r.id, a.status)}
                        >
                          {busyId === r.id ? '…' : a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}