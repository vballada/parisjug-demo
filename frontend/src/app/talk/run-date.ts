const FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
});

/**
 * Formats a date of the CI files in Paris time, or returns null when there is none.
 * Jira writes the offset without a colon (+0100), which not every browser parses.
 */
export function formatRunDate(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  return Number.isNaN(date.getTime()) ? null : FORMAT.format(date);
}
