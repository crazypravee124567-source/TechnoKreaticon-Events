/**
 * Single source of truth for the event start date and time in IST (UTC+05:30).
 * Update `timeIST` (HH:MM:SS, 24-hour format) once the official start time is announced.
 */
export const EVENT_COUNTDOWN_CONFIG = {
  date: '2027-02-19',
  timeIST: '00:00:00',
  timeZoneOffset: '+05:30',
}

export function getEventTargetDate(config = EVENT_COUNTDOWN_CONFIG) {
  return new Date(`${config.date}T${config.timeIST}${config.timeZoneOffset}`)
}

export function calculateTimeRemaining(targetDate, now = new Date()) {
  const targetMs = targetDate instanceof Date ? targetDate.getTime() : new Date(targetDate).getTime()
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime()
  const diff = Math.max(0, targetMs - nowMs)

  if (diff === 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, completed: true }
  }

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { totalMs: diff, days, hours, minutes, seconds, completed: false }
}
