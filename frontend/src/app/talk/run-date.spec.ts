import { formatRunDate } from './run-date';

describe('formatRunDate', () => {
  it('reads the Jira format, whose offset has no colon', () => {
    expect(formatRunDate('2027-01-12T19:05:00.000+0100')).toBe('12 Jan 2027, 19:05');
  });

  it('shows an ISO instant in Paris time', () => {
    expect(formatRunDate('2027-01-12T18:42:10.123456Z')).toBe('12 Jan 2027, 19:42');
  });

  it('gives nothing for a missing or unreadable date', () => {
    expect(formatRunDate(null)).toBeNull();
    expect(formatRunDate(undefined)).toBeNull();
    expect(formatRunDate('starting')).toBeNull();
  });
});
