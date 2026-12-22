import { formatDuration, parseInstant } from './instant';

describe('parseInstant', () => {
  it('parses the Jira offset without a colon', () => {
    expect(parseInstant('2026-12-22T16:44:24.123+0100')?.toISOString()).toBe('2026-12-22T15:44:24.123Z');
  });

  it('leaves ISO instants untouched', () => {
    expect(parseInstant('2026-12-22T16:00:00Z')?.toISOString()).toBe('2026-12-22T16:00:00.000Z');
    expect(parseInstant('2026-12-22T16:00:00+01:00')?.toISOString()).toBe('2026-12-22T15:00:00.000Z');
  });

  it('returns null for what is not a date', () => {
    for (const value of ['starting', '', null, undefined]) expect(parseInstant(value)).toBeNull();
  });
});

describe('formatDuration', () => {
  const start = new Date('2026-12-22T15:00:00Z');

  it('formats minutes, then hours', () => {
    expect(formatDuration(start, new Date('2026-12-22T15:42:07Z'))).toBe('42 min 07 s');
    expect(formatDuration(start, new Date('2026-12-22T16:05:59Z'))).toBe('1 h 05 min');
  });

  it('returns null when an end is unknown or the order is wrong', () => {
    expect(formatDuration(start, null)).toBeNull();
    expect(formatDuration(null, start)).toBeNull();
    expect(formatDuration(start, new Date('2026-12-22T14:00:00Z'))).toBeNull();
  });
});
