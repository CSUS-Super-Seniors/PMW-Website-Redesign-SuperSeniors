import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatProfileTimestamp } from './customerProfileFormat';
import { formatJobDate } from './jobFormat';

afterEach(() => vi.restoreAllMocks());

describe('profile timestamp and calendar dates', () => {
  it('formats a UTC instant crossing the America/Los_Angeles date boundary', () => {
    const nativeFormat = Date.prototype.toLocaleDateString;
    const format = vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(function (
      this: Date,
      locales,
      options,
    ) {
      // Model the viewer timezone without relying on the test runner's host TZ.
      expect(this.toISOString()).toBe('2026-11-28T01:30:00.000Z');
      return nativeFormat.call(this, locales, { ...options, timeZone: 'America/Los_Angeles' });
    });
    expect(formatProfileTimestamp('2026-11-28T01:30:00Z')).toBe('Nov 27, 2026');
    expect(format.mock.calls[0][1]).not.toHaveProperty('timeZone');
  });

  it('keeps date-only job and follow-up fields on their calendar day', () => {
    expect(formatJobDate('2026-11-28')).toBe('Nov 28, 2026');
    expect(formatJobDate('2026-12-05')).toBe('Dec 5, 2026');
  });

  it('does not invent dates for invalid timestamps', () => {
    expect(formatProfileTimestamp('not-a-date')).toBeNull();
  });
});
