// Personal Feature (Digit 5): pure countdown formatter (no React, no Firebase).
export function formatCountdown(targetTimestamp) {
  const now = new Date()
  let target

  if (targetTimestamp?.toDate) {
    target = targetTimestamp.toDate()
  } else if (targetTimestamp instanceof Date) {
    target = targetTimestamp
  } else if (typeof targetTimestamp === 'number' || typeof targetTimestamp === 'string') {
    target = new Date(targetTimestamp)
  } else {
    target = new Date(now)
    target.setHours(22, 0, 0, 0) // fallback: 10:00 PM tonight
  }

  const diff = target - now
  if (diff <= 0 || Number.isNaN(diff)) {
    return 'Ended'
  }

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s left`
}
