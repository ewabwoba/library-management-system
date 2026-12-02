const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Fine owed for a late return.
 * - Returned on or before the due date -> 0.
 * - Otherwise every started day late is charged (1 day + 1 hour = 2 days).
 * Result is rounded to 2 decimal places.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a non-negative number');
  }

  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0) return 0;

  const daysLate = Math.ceil(lateMs / MS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}