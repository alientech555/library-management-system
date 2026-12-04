/**
 * calculateFine
 *
 * Pure function — no side effects, no I/O, no Date.now() dependency.
 * Given a due date, a return date, and a daily rate, returns the fine owed.
 *
 * Rules:
 *   - Returned on or before the due date → 0
 *   - Returned after the due date → (daysLate * ratePerDay)
 *   - "Days late" is measured in calendar days, rounded up so a partial day
 *     counts as a full day (standard library practice).
 *
 * Why a pure function?
 *   1. Trivially testable — pass inputs, assert outputs.
 *   2. Deterministic — same inputs always produce same outputs.
 *   3. No hidden dependencies — no clock, no DB, no env vars.
 *
 * Note on date math: we normalize both dates to UTC midnight before
 * differencing, so a 23:59 return on the due date still counts as "on time"
 * regardless of the time-of-day stored in the DB.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new Error('ratePerDay must be non-negative');
  }

  // Normalize to UTC midnight so time-of-day doesn't affect the day count.
  const dueMidnight     = new Date(Date.UTC(dueDate.getUTCFullYear(),     dueDate.getUTCMonth(),     dueDate.getUTCDate()));
  const returnMidnight  = new Date(Date.UTC(returnDate.getUTCFullYear(),  returnDate.getUTCMonth(),  returnDate.getUTCDate()));

  const msPerDay = 24 * 60 * 60 * 1000;
  const diffMs   = returnMidnight.getTime() - dueMidnight.getTime();
  const daysLate = Math.ceil(diffMs / msPerDay);

  if (daysLate <= 0) return 0;
  return Number((daysLate * ratePerDay).toFixed(2)); // avoid floating-point dust
}