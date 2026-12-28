export function formatCost(usd: number) {
  return `$${usd.toFixed(2)}`;
}

/** Seconds as "1m 47s". */
export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return minutes > 0 ? `${minutes}m ${rest}s` : `${rest}s`;
}

/** Minutes as "11h 28m". */
export function formatHours(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = String(Math.round(minutes % 60)).padStart(2, "0");
  return `${hours}h ${rest}m`;
}

/** Seconds as a clock reading, such as "0:05". */
export function formatClock(seconds: number) {
  const rest = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${Math.floor(seconds / 60)}:${rest}`;
}

export function formatCount(count: number) {
  return count < 1000 ? String(Math.round(count)) : `${(count / 1000).toFixed(1)}k`;
}
