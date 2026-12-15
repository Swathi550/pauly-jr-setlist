// Times are stored as 24-hour "HH:MM" strings, which sort correctly as text
// and map directly to <input type="time">.

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function isValidTime(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value)
}

export function isValidDate(value) {
  if (typeof value !== 'string') return false
  const match = DATE_PATTERN.exec(value)
  if (!match) return false
  const [, y, m, d] = match.map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export function timeToMinutes(value) {
  if (!isValidTime(value)) return Number.POSITIVE_INFINITY
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

/** "06:30" -> "6:30 AM". Returns an em dash for missing or invalid values. */
export function formatTime(value) {
  if (!isValidTime(value)) return '—'
  const [hours, minutes] = value.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`
}

/** Parses "YYYY-MM-DD" as a local date (avoids the UTC off-by-one-day trap). */
export function parseLocalDate(value) {
  if (!isValidDate(value)) return null
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(value, style = 'long') {
  const date = parseLocalDate(value)
  if (!date) return '—'
  const options =
    style === 'short'
      ? { month: 'short', day: 'numeric', year: 'numeric' }
      : { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }
  return date.toLocaleDateString('en-US', options)
}

export function toDateInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function nowAsTime(now = new Date()) {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}
