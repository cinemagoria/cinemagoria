// When a title counts in a list: the day it was watched if known, else when it was rated or, unrated, added.
export function listTime(savedAt, watchedOn) {
  // SQLite timestamps are UTC without a marker.
  const saved = savedAt ? new Date(/[TZ]/.test(savedAt) ? savedAt : `${savedAt.replace(' ', 'T')}Z`) : new Date(0)
  if (!watchedOn) return saved.getTime()
  if (watchedOn === 'before') return 0
  const watched = new Date(`${watchedOn.length === 4 ? `${watchedOn}-01-01` : watchedOn}T12:00`)
  // Same day: the exact time keeps the order within the day.
  return (watched.toDateString() === saved.toDateString() ? saved : watched).getTime()
}
