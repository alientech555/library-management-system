import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const rate = 0.5; // $0.50 per day

  // Helper to build a UTC date at midnight — avoids local-TZ surprises.
  const utcDate = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

  it('returns 0 when the book is returned on the due date', () => {
    const due    = utcDate(2026, 12, 1);
    const return_ = utcDate(2026, 12, 1);
    expect(calculateFine(due, return_, rate)).toBe(0);
  });

  it('returns 0 when the book is returned before the due date', () => {
    const due    = utcDate(2026, 12, 10);
    const return_ = utcDate(2026, 12, 5);
    expect(calculateFine(due, return_, rate)).toBe(0);
  });

  it('calculates the correct fine for a late return (5 days late)', () => {
    const due    = utcDate(2026, 12, 1);
    const return_ = utcDate(2026, 12, 6); // 5 days late
    expect(calculateFine(due, return_, rate)).toBe(2.5);
  });

  it('rounds partial days up to a full day', () => {
    // 1 day and 1 millisecond late → should count as 2 days.
    const due    = utcDate(2026, 12, 1);
    const return_ = new Date(utcDate(2026, 12, 2).getTime() + 1);
    expect(calculateFine(due, return_, rate)).toBe(1.0);
  });

  it('handles a zero rate without producing NaN', () => {
    const due    = utcDate(2026, 12, 1);
    const return_ = utcDate(2026, 12, 10);
    expect(calculateFine(due, return_, 0)).toBe(0);
  });

  it('throws when ratePerDay is negative', () => {
    const due    = utcDate(2026, 12, 1);
    const return_ = utcDate(2026, 12, 10);
    expect(() => calculateFine(due, return_, -1)).toThrow();
  });
});