export const RUNNING_STATUSES = ['queued', 'building'];

export function isRunning(build) {
  return Boolean(build && RUNNING_STATUSES.includes(build.status));
}

/** True when a running build has not moved for a while, so it is worth re-checking with GitHub. */
export function isStale(build, minutes = 2) {
  if (!isRunning(build)) return false;
  const stamp = new Date(build.updated_date || build.created_date).getTime();
  return Date.now() - stamp > minutes * 60000;
}

export function minutesSince(value) {
  const stamp = new Date(value).getTime();
  if (Number.isNaN(stamp)) return 0;
  return Math.max(0, Math.floor((Date.now() - stamp) / 60000));
}