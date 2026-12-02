import { Link, useLocation } from 'react-router'
import BookingHeader from '../components/BookingHeader'
import type { Booking } from '../data/booking'
import { coaches } from '../data/coaches'
import './BookingConfirmationPage.css'

const dateLabel = new Intl.DateTimeFormat('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
})
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

export default function BookingConfirmationPage({ bookings }: { bookings: readonly Booking[] }) {
  const { state } = useLocation()
  const bookingId: unknown = state?.bookingId
  const booking = typeof bookingId === 'string'
    ? bookings.find(({ id, status }) => id === bookingId && status === 'confirmed')
    : undefined
  const coach = booking && coaches.find(({ id }) => id === booking.coachId)

  return (
    <div className="confirmation-layout">
      <BookingHeader className="confirmation-header" minimal />
      <main className="page-width confirmation-page" id="main-content" tabIndex={-1}>
        <section className="confirmation-card" aria-labelledby="confirmation-heading">
          {booking && coach ? (
            <>
              <span className="confirmation-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 12 5 5L20 6" />
                </svg>
              </span>
              <h1 id="confirmation-heading">Booking Confirmed</h1>
              <p className="confirmation-message">You’re all set. Your coaching session is confirmed.</p>
              <div className="confirmation-details">
                <p>{coach.name} · {coach.topic} Coach</p>
                <p>
                  <time dateTime={new Date(booking.startAt).toISOString()}>{dateLabel.format(booking.startAt)}</time>
                  {' · '}{timeLabel.formatRange(booking.startAt, booking.endAt)}
                </p>
                <p>{booking.duration} minutes · Reference <strong>{booking.id}</strong></p>
              </div>
            </>
          ) : (
            <>
              <h1 id="confirmation-heading">Booking confirmation unavailable</h1>
              <p className="confirmation-message">Check My Bookings for your upcoming sessions.</p>
            </>
          )}
          <div className="confirmation-actions">
            <Link className="action-link" to="/my-bookings">View My Bookings</Link>
            <Link className="confirmation-home-link" to="/">Back to Home</Link>
          </div>
        </section>
      </main>
    </div>
  )
}
