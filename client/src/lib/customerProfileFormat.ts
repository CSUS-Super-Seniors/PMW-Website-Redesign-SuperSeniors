/** Timestamps are instants, unlike date-only job and follow-up calendar fields. */
export function formatProfileTimestamp(timestamp: string): string | null {
  const instant = new Date(timestamp);
  if (Number.isNaN(instant.getTime())) return null;
  return instant.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
