import { canBook, createDraft, getAvailability, type Booking, type BookingDraft, type CancellationReason, type SessionDuration } from './booking'
import { coaches } from './coaches'

export type BookingGroup = 'upcoming' | 'past' | 'cancelled'

export function getBookingGroup(booking: Booking, now: Date): BookingGroup {
  if (booking.status === 'cancelled') return 'cancelled'
  return booking.endAt <= now.getTime() ? 'past' : 'upcoming'
}

export function isManageable(booking: Booking, now: Date) {
  return booking.status !== 'cancelled' && booking.startAt > now.getTime()
}

export function getBookingGroups(bookings: readonly Booking[], now: Date) {
  const groups: Record<BookingGroup, Booking[]> = { upcoming: [], past: [], cancelled: [] }

  for (const booking of bookings) groups[getBookingGroup(booking, now)].push(booking)

  groups.upcoming.sort((first, second) => first.startAt - second.startAt)
  groups.past.sort((first, second) => second.startAt - first.startAt)
  groups.cancelled.sort((first, second) => second.startAt - first.startAt)
  return groups
}

export function getBookingStats(bookings: readonly Booking[]) {
  return {
    successful: bookings.filter(({ status }) => status === 'confirmed').length,
    cancelled: bookings.filter(({ status }) => status === 'cancelled').length,
    rescheduled: bookings.filter(({ rescheduledFrom }) => rescheduledFrom).length,
  }
}

export function cancelBooking(bookings: Booking[], id: string, now: Date, reason?: CancellationReason): Booking[] {
  return bookings.map((booking) =>
    booking.id === id && isManageable(booking, now) ? { ...booking, status: 'cancelled', cancellationReason: reason } : booking,
  )
}

export function rescheduleBooking(booking: Booking, draft: BookingDraft, bookings: readonly Booking[], now: Date): Booking | undefined {
  const coach = coaches.find(({ id }) => id === booking.coachId)
  if (!coach || draft.coachId !== booking.coachId || !isManageable(booking, now) || draft.startAt === booking.startAt) return

  const otherBookings = bookings.filter(({ id }) => id !== booking.id)
  if (!canBook(draft, getAvailability(coach, now), otherBookings, now)) return

  return { ...booking, ...draft, rescheduledFrom: { startAt: booking.startAt, endAt: booking.endAt } }
}

export function createMockBookings(now = new Date()): Booking[] {
  function fixture(id: string, coachId: string, days: number, hour: number, duration: SessionDuration, status: Booking['status']): Booking {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour)
    return { ...createDraft(coachId, start.getTime(), duration), id, status }
  }

  const completed = fixture('CF-DEMO-0038', 'amara-bennet', -5, 13, 30, 'confirmed')
  const previous = new Date(completed.startAt)
  previous.setDate(previous.getDate() - 2)
  return [
    fixture('CF-DEMO-0042', 'felix-chen', 1, 10, 45, 'confirmed'),
    fixture('CF-DEMO-0043', 'nara-smith', 1, 11, 30, 'confirmed'),
    fixture('CF-DEMO-0044', 'priya-sharma', 4, 9, 60, 'pending'),
    fixture('CF-DEMO-0040', 'adam-hassan', -3, 17, 30, 'cancelled'),
    { ...completed, rescheduledFrom: { startAt: previous.getTime(), endAt: previous.getTime() + completed.endAt - completed.startAt } },
  ]
}
