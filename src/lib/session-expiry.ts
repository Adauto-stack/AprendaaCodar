export const SESSION_INACTIVITY_LIMIT_MS = 14 * 24 * 60 * 60 * 1000;

export function hasSessionExpiredForInactivity(
  lastActiveAt: string | null,
  now = Date.now(),
) {
  if (!lastActiveAt) return false;

  const timestamp = Number(lastActiveAt);
  return (
    Number.isFinite(timestamp) &&
    timestamp > 0 &&
    now - timestamp >= SESSION_INACTIVITY_LIMIT_MS
  );
}
