// The day an entry belongs to, as a date input spells it and back again.
// Local time throughout: something written down at half past eleven at night
// belongs to that evening, not to the next morning somewhere else.

function pad(n) {
  return n < 10 ? `0${n}` : String(n);
}

export function toDateInput(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// The time of day comes from now, not from midnight: two moments caught up on
// the same past day still land at different times and keep their order — and
// the moment is what an entry is filed under, so it has to stay its own.
export function dateInputToTime(value, now) {
  const ref = new Date(typeof now === 'number' ? now : Date.now());
  const parts = String(value || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => isNaN(n))) return ref.getTime();
  return new Date(
    parts[0], parts[1] - 1, parts[2],
    ref.getHours(), ref.getMinutes(), ref.getSeconds(), ref.getMilliseconds(),
  ).getTime();
}
