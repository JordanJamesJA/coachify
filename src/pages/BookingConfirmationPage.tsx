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
    <>
      <BookingHeader minimal />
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
              <p className="confirmation-message">Your booking has been successfully confirmed.</p>
              <div className="confirmation-details">
                <p>{coach.name} · {coach.topic} Coach</p>
                <p>
                  <time dateTime={new Date(booking.startAt).toISOString()}>{dateLabel.format(booking.startAt)}</time>
                  {' · '}{timeLabel.formatRange(booking.startAt, booking.endAt)}
                </p>
                <p>Reference <strong>{booking.id}</strong></p>
              </div>
            </>
          ) : (
            <>
              <h1 id="confirmation-heading">Booking confirmation unavailable</h1>
              <p className="confirmation-message">This session has no booking confirmation to display.</p>
            </>
          )}
          <div className="confirmation-actions">
            <Link className="confirmation-action-desktop" to="/my-bookings">Back to My Bookings</Link>
            <Link className="confirmation-action-desktop" to="/coaches">Find Another Coach</Link>
            <Link className="confirmation-action-mobile" to="/coaches">Coaches</Link>
            <Link className="confirmation-action-mobile" to="/my-bookings">My Bookings</Link>
          </div>
        </section>
      </main>
    </>
  )
}
