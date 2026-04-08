/**
 * Returns a date string in YYYY-MM-DD format (UTC).
 */
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Returns a date string in YYYY-MM-DD format using local timezone.
 */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Returns a new Date representing the end of the given day in local time (23:59:59.999).
 */
export function endOfDayUTC(date: Date): Date {
  const end = new Date(date)
  end.setHours(23, 59, 59, 999)
  return end
}

/**
 * Returns a new Date with the given number of days subtracted.
 */
export function subtractDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() - days)
  return result
}
