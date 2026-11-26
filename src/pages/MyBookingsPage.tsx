import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { getCoachPortrait } from '../assets'
import BookingHeader from '../components/BookingHeader'
import RoundedMedia from '../components/RoundedMedia'
import type { Booking } from '../data/booking'
import { getBookingGroups, getBookingStats, isManageable, type BookingGroup } from '../data/bookingManagement'
import { coaches } from '../data/coaches'
import './MyBookingsPage.css'

const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const groups: { id: BookingGroup; label: string; empty: string }[] = [
  { id: 'upcoming', label: 'Upcoming Sessions', empty: 'You have no upcoming sessions.' },
  { id: 'past', label: 'Past Sessions', empty: 'You have no past sessions.' },
  { id: 'cancelled', label: 'Cancelled', empty: 'You have no cancelled sessions.' },
]

type MyBookingsPageProps = { bookings: readonly Booking[]; onCancel: (id: string) => void }

function BookingStatIcon({ type }: { type: 'successful' | 'cancelled' | 'rescheduled' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {type === 'rescheduled' ? (
        <path d="M20 8a8 8 0 0 0-13-3L4 8m0-4v4h4m-4 8a8 8 0 0 0 13 3l3-3m0 4v-4h-4" />
      ) : (
        <>
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M8 3v4m8-4v4M4 10h16" />
          <path d={type === 'successful' ? 'm9 15 2 2 4-4' : 'm10 13 4 4m0-4-4 4'} />
        </>
      )}
    </svg>
  )
}

export default function MyBookingsPage({ bookings, onCancel }: MyBookingsPageProps) {
  const [filter, setFilter] = useState<BookingGroup>('upcoming')
  const [cancelTarget, setCancelTarget] = useState<Booking>()
  const [feedback, setFeedback] = useState('')
  const { state } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const keepButton = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const cancelledInDialog = useRef(false)

  const now = new Date()
  const bookingGroups = getBookingGroups(bookings, now)
  const featured = bookingGroups.upcoming.find((booking) => booking.status === 'confirmed' && isManageable(booking, now))
  const featuredCoach = coaches.find(({ id }) => id === featured?.coachId)
  const selectedGroup = groups.find(({ id }) => id === filter)
  const totals = getBookingStats(bookings)
  const stats = [
    { type: 'successful', label: 'Successful Bookings', count: totals.successful },
    { type: 'cancelled', label: 'Cancelled Bookings', count: totals.cancelled },
    { type: 'rescheduled', label: 'Rescheduled Bookings', count: totals.rescheduled },
  ] as const

  useLayoutEffect(() => {
    if (!cancelTarget || !dialog.current || dialog.current.open) return
    dialog.current.showModal()
    keepButton.current?.focus()
  }, [cancelTarget])

  function openCancellation(booking: Booking, button: HTMLButtonElement) {
    cancelledInDialog.current = false
    trigger.current = button
    setCancelTarget(booking)
  }

  function closeCancellation() {
    if (cancelledInDialog.current || !trigger.current?.isConnected) filterButton.current?.focus()
    else trigger.current.focus()
    setCancelTarget(undefined)
  }

  function confirmCancellation() {
    if (!cancelTarget) return
    if (isManageable(cancelTarget, new Date())) {
      cancelledInDialog.current = true
      onCancel(cancelTarget.id)
      setFeedback('Booking cancelled. You can find it under Cancelled.')
    } else {
      setFeedback('This session has already started and can no longer be cancelled.')
    }
    dialog.current?.close()
  }

  const cancellationCoach = coaches.find(({ id }) => id === cancelTarget?.coachId)

  return (
    <>
      <BookingHeader floatingNavigation />
      <main className="page-width my-bookings" id="main-content" tabIndex={-1}>
        <h1>My Bookings</h1>
        <p className="my-bookings-intro">View and manage your coaching sessions.</p>
        <p className="my-bookings-feedback" role="status">
          {feedback || (state?.bookingRescheduled ? 'Booking rescheduled.' : '')}
        </p>

        <dl className="booking-stats" aria-label="Booking totals">
          {stats.map(({ type, label, count }) => (
            <div key={type}>
              <span className="booking-stat-icon" aria-hidden="true"><BookingStatIcon type={type} /></span>
              <dt>{label}</dt>
              <dd>{count}</dd>
            </div>
          ))}
        </dl>

        <section className="booking-spotlight" aria-labelledby="upcoming-session">
          <h2 id="upcoming-session">Upcoming Session</h2>
          {featured && featuredCoach ? (
            <div className="booking-spotlight-card">
              <div className="booking-spotlight-identity">
                <span className="booking-spotlight-avatar" aria-hidden="true">
                  {featuredCoach.name.split(' ').map((part) => part[0]).join('')}
                </span>
                <div><h3>{featuredCoach.name}</h3><p>{featuredCoach.topic} Coach</p></div>
              </div>
              <dl>
                <div><dt>Date</dt><dd>{dateLabel.format(featured.startAt)}</dd></div>
                <div><dt>Time</dt><dd>{timeLabel.formatRange(featured.startAt, featured.endAt)}</dd></div>
                <div><dt>Duration</dt><dd>{featured.duration} minutes</dd></div>
                <div><dt>Booking reference</dt><dd>{featured.id}</dd></div>
              </dl>
            </div>
          ) : <p className="bookings-empty">You have no confirmed upcoming sessions.</p>}
        </section>

        <section className="booking-register" aria-labelledby="booking-register-title">
          <h2 className="sr-only" id="booking-register-title">Booking history</h2>
          <div className="booking-filters" role="group" aria-label="Filter sessions">
            {groups.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                ref={filter === id ? filterButton : undefined}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}{id === 'upcoming' && ` (${bookingGroups.upcoming.length})`}
              </button>
            ))}
          </div>

          <p className={bookingGroups[filter].length ? 'sr-only' : 'bookings-empty'} role="status">
            {bookingGroups[filter].length
              ? `${bookingGroups[filter].length} ${bookingGroups[filter].length === 1 ? 'session' : 'sessions'} shown.`
              : selectedGroup?.empty}
          </p>
          <div className="booking-register-list">
            {bookingGroups[filter].map((booking) => {
              const coach = coaches.find(({ id }) => id === booking.coachId)
              const status = filter === 'past' && booking.status === 'confirmed' ? 'completed' : booking.status
              return (
                <article className="booking-entry" key={booking.id} aria-labelledby={`booking-${booking.id}`}>
                  <div className="booking-entry-head">
                    {coach && <RoundedMedia src={getCoachPortrait(coach.id)} alt="" variant="booking-history" />}
                    <div className="booking-entry-identity">
                      <h3 id={`booking-${booking.id}`}>{coach?.name ?? 'Coaching session'}</h3>
                      {coach && (
                        <>
                          <p>{coach.topic} Coach</p>
                          <ul className="booking-entry-skills" aria-label="Skills" role="list">
                            {coach.skills.map((skill) => <li key={skill}>{skill}</li>)}
                          </ul>
                        </>
                      )}
                    </div>
                    <span className={`booking-status booking-status--${status}`}>{status}</span>
                  </div>
                  <div className="booking-entry-bottom">
                    <p className="booking-entry-date">
                      <strong>{filter === 'upcoming' ? 'Due:' : 'Scheduled:'}</strong>
                      <time dateTime={new Date(booking.startAt).toISOString()}>{dateLabel.format(booking.startAt)}</time>
                      <span>{timeLabel.formatRange(booking.startAt, booking.endAt)}</span>
                    </p>
                    {coach && isManageable(booking, now) && (
                      <div className="booking-entry-actions">
                        <Link className="action-link" to={{ pathname: '/book-a-slot', search: new URLSearchParams({ reschedule: booking.id }).toString() }}>
                          Reschedule<span className="sr-only"> session with {coach.name}</span>
                        </Link>
                        <button className="action-link booking-danger" type="button" onClick={(event) => openCancellation(booking, event.currentTarget)}>
                          Cancel<span className="sr-only"> session with {coach.name}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <Link className="action-link bookings-find" to="/coaches">Find a Coach</Link>

        <dialog className="booking-cancel-dialog" ref={dialog} aria-labelledby="cancel-booking-title" aria-describedby="cancel-booking-detail" onClose={closeCancellation}>
          <h2 id="cancel-booking-title">Cancel this booking?</h2>
          <p id="cancel-booking-detail">
            {cancelTarget && <>Your session{cancellationCoach && ` with ${cancellationCoach.name}`} on {dateLabel.format(cancelTarget.startAt)} at {timeLabel.format(cancelTarget.startAt)} will be cancelled.</>}
          </p>
          <div className="booking-entry-actions">
            <button className="action-link" type="button" ref={keepButton} onClick={() => dialog.current?.close()}>Keep booking</button>
            <button className="action-link booking-danger" type="button" onClick={confirmCancellation}>Cancel booking</button>
          </div>
        </dialog>
      </main>
    </>
  )
}
