import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const due = new Date('2026-01-10T12:00:00Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-01-10T12:00:00Z'), 10)).toBe(0);
  });

  it('returns 0 for an early return', () => {
    expect(calculateFine(due, new Date('2026-01-05T09:00:00Z'), 10)).toBe(0);
  });

  it('charges rate x days for a late return', () => {
    expect(calculateFine(due, new Date('2026-01-13T12:00:00Z'), 10)).toBe(30);
  });

  it('rounds a partial late day up to a full day', () => {
    expect(calculateFine(due, new Date('2026-01-11T13:00:00Z'), 10)).toBe(20);
  });

  it('rejects a negative rate', () => {
    expect(() => calculateFine(due, due, -1)).toThrow(RangeError);
  });
});