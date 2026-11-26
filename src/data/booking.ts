import { dateKey, getUpcomingSlots } from './coachDirectory'
import type { Coach } from './coaches'

export const sessionDurations = [15, 30, 45, 60] as const
export type SessionDuration = (typeof sessionDurations)[number]

export type TimeRange = { startAt: number; endAt: number }
export type AvailabilityWindow = TimeRange & { coachId: string }
export type TimeSlot = TimeRange & { available: boolean }
export type BookingDraft = TimeRange & { coachId: string; duration: SessionDuration; goals: string }
export type CancellationReason = 'schedule-conflict' | 'plans-changed' | 'booked-by-mistake' | 'other'
export type Booking = BookingDraft & {
  id: string
  status: 'confirmed' | 'pending' | 'cancelled'
  rescheduledFrom?: TimeRange
  cancellationReason?: CancellationReason
}

const minute = 60_000

export function getAvailability(coach: Coach, now: Date): AvailabilityWindow[] {
  const windows: AvailabilityWindow[] = []

  for (const slot of getUpcomingSlots(coach, now)) {
    const startAt = slot.getTime()
    const endAt = startAt + 60 * minute
    const previous = windows.at(-1)

    if (previous && previous.endAt >= startAt) {
      previous.endAt = Math.max(previous.endAt, endAt)
    } else {
      windows.push({ coachId: coach.id, startAt, endAt })
    }
  }

  return windows
}

export function canBook(draft: BookingDraft, windows: readonly AvailabilityWindow[], bookings: readonly Booking[], now: Date) {
  return sessionDurations.includes(draft.duration) &&
    draft.endAt === draft.startAt + draft.duration * minute &&
    draft.startAt >= now.getTime() &&
    windows.some((window) => window.coachId === draft.coachId &&
      draft.startAt >= window.startAt && draft.endAt <= window.endAt) &&
    !bookings.some((booking) => booking.status === 'confirmed' &&
      booking.coachId === draft.coachId &&
      booking.startAt < draft.endAt && draft.startAt < booking.endAt)
}

export function createDraft(coachId: string, startAt: number, duration: SessionDuration, goals = ''): BookingDraft {
  return { coachId, startAt, endAt: startAt + duration * minute, duration, goals: goals.trim() }
}

export function getBookingDays(now: Date) {
  return Array.from({ length: 8 }, (_, index) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + index),
  )
}

export function getTimeSlots(date: Date, coachId: string, duration: SessionDuration, windows: readonly AvailabilityWindow[], bookings: readonly Booking[], now: Date): TimeSlot[] {
  const datesMatch = (timestamp: number) => dateKey(new Date(timestamp)) === dateKey(date)
  const dayWindows = windows.filter(({ startAt }) => datesMatch(startAt))
  const latestEnd = Math.max(
    new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, duration).getTime(),
    ...dayWindows.map(({ endAt }) => endAt),
  )
  const slots: TimeSlot[] = []
  const firstStart = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 8).getTime()

  for (let startAt = firstStart; startAt + duration * minute <= latestEnd; startAt += 30 * minute) {
    const draft = createDraft(coachId, startAt, duration)
    slots.push({ startAt, endAt: draft.endAt, available: canBook(draft, windows, bookings, now) })
  }

  return slots
}
