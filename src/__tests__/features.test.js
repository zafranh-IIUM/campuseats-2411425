import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { formatCountdown } from '../features.js'

describe('formatCountdown (Digit 5)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-06T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats 2 hours and 5 minutes remaining', () => {
    const target = new Date('2026-12-06T14:05:00Z')
    expect(formatCountdown(target)).toBe('02h 05m 00s left')
  })

  it('formats under 1 minute remaining', () => {
    const target = new Date('2026-12-06T12:00:45Z')
    expect(formatCountdown(target)).toBe('00h 00m 45s left')
  })

  it('returns Ended when the special has already ended', () => {
    expect(formatCountdown(new Date('2026-12-06T11:30:00Z'))).toBe('Ended')
    expect(formatCountdown(new Date('2026-12-06T12:00:00Z'))).toBe('Ended')
  })

  it('accepts a Firestore-like Timestamp object with toDate()', () => {
    const fakeTimestamp = { toDate: () => new Date('2026-12-06T14:05:30Z') }
    expect(formatCountdown(fakeTimestamp)).toBe('02h 05m 30s left')
  })
})
