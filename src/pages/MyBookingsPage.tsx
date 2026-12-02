import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { getCoachPortrait } from '../assets'
import BookingHeader from '../components/BookingHeader'
import Dropdown, { type DropdownOption } from '../components/Dropdown'
import InlineReschedule from '../components/InlineReschedule'
import RoundedMedia from '../components/RoundedMedia'
import type { Booking, BookingDraft, CancellationReason } from '../data/booking'
import { getBookingGroups, getBookingStats, isManageable, type BookingGroup } from '../data/bookingManagement'
import { coaches } from '../data/coaches'
import { keepDialogTabFocus } from '../hooks/keepDialogTabFocus'
import './MyBookingsPage.css'

const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const groups: { id: BookingGroup; label: string; empty: string }[] = [
  { id: 'upcoming', label: 'Upcoming Sessions', empty: 'You have no upcoming sessions.' },
  { id: 'past', label: 'Past Sessions', empty: 'You have no past sessions.' },
  { id: 'cancelled', label: 'Cancelled', empty: 'You have no cancelled sessions.' },
]

const reasonOptions: readonly DropdownOption<CancellationReason | ''>[] = [
  { value: '', label: 'Select a reason…' },
  { value: 'schedule-conflict', label: 'Scheduling conflict' },
  { value: 'plans-changed', label: 'Plans changed' },
  { value: 'booked-by-mistake', label: 'Booked by mistake' },
  { value: 'other', label: 'Other' },
]

type MyBookingsPageProps = {
  bookings: readonly Booking[]
  onCancel: (id: string, reason: CancellationReason | undefined, now: Date) => void
  onReschedule: (id: string, draft: BookingDraft, now: Date) => void
}

export default function MyBookingsPage({ bookings, onCancel, onReschedule }: MyBookingsPageProps) {
  const { state } = useLocation()
  const [filter, setFilter] = useState<BookingGroup>('upcoming')
  const [cancelTarget, setCancelTarget] = useState<Booking | undefined>(() => {
    const now = new Date()
    return bookings.find((booking) => booking.id === state?.cancelBookingId && isManageable(booking, now))
  })
  const [feedback, setFeedback] = useState('')
  const [rescheduleId, setRescheduleId] = useState<string>()
  const rescheduleTrigger = useRef<HTMLButtonElement>(null)
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const [reason, setReason] = useState<CancellationReason | ''>('')
  const [reasonOpen, setReasonOpen] = useState(false)
  const keepButton = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const cancelledInDialog = useRef(false)

  const now = new Date()
  const bookingGroups = getBookingGroups(bookings, now)
  const selectedGroup = groups.find(({ id }) => id === filter)
  const totals = getBookingStats(bookings)
  const stats = [
    { type: 'successful', label: 'Successful Bookings', count: totals.successful },
    { type: 'cancelled', label: 'Cancelled Bookings', count: totals.cancelled },
    { type: 'rescheduled', label: 'Rescheduled Bookings', count: totals.rescheduled },
  ] as const

  useLayoutEffect(() => {
    if (!cancelTarget || !dialog || dialog.open) return
    dialog.showModal()
    keepButton.current?.focus()
  }, [cancelTarget, dialog])

  function openCancellation(booking: Booking, button: HTMLButtonElement) {
    if (cancelTarget || dialog?.open || !isManageable(booking, new Date())) return
    cancelledInDialog.current = false
    setReason('')
    setReasonOpen(false)
    trigger.current = button
    setCancelTarget(booking)
  }

  function closeCancellation() {
    if (cancelledInDialog.current || !trigger.current?.isConnected) filterButton.current?.focus()
    else trigger.current.focus()
    setReasonOpen(false)
    setCancelTarget(undefined)
  }

  function confirmCancellation() {
    if (!cancelTarget || !dialog?.open || cancelledInDialog.current) return
    const booking = bookings.find(({ id }) => id === cancelTarget.id)
    const submittedAt = new Date()
    if (booking && isManageable(booking, submittedAt)) {
      cancelledInDialog.current = true
      onCancel(booking.id, reason || undefined, submittedAt)
      setFeedback('Booking cancelled. You can find it under Cancelled.')
    } else {
      setFeedback('This session has already started and can no longer be cancelled.')
    }
    dialog.close()
  }

  function moveCategory(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = groups.length
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = (index + count - 1) % count; break
      case 'ArrowRight': next = (index + 1) % count; break
      case 'Home': next = 0; break
      case 'End': next = count - 1; break
      default: return
    }

    event.preventDefault()
    selectFilter(groups[next].id)
    event.currentTarget.parentElement?.querySelectorAll('button').item(next)?.focus()
  }

  function selectFilter(group: BookingGroup) {
    if (group !== filter) setRescheduleId(undefined)
    setFilter(group)
  }

  function closeReschedule() {
    setRescheduleId(undefined)
    rescheduleTrigger.current?.focus()
  }

  const cancellationCoach = coaches.find(({ id }) => id === cancelTarget?.coachId)
  const keepBooking = (
    <button className="action-link" type="button" ref={keepButton} onClick={() => dialog?.close()}>
      Keep My Booking
    </button>
  )
  const cancelBooking = (
    <button className="action-link booking-cancel-confirm" type="button" onClick={confirmCancellation}>
      Confirm Cancellation
    </button>
  )

  return (
    <>
      <BookingHeader className="bookings-header" />
      <main className="page-width my-bookings" id="main-content" tabIndex={-1}>
        <h1>My Bookings</h1>
        <p className="my-bookings-intro">View and manage your coaching sessions.</p>
        <p className="my-bookings-feedback" role="status">
          {feedback || (state?.bookingRescheduled ? 'Booking rescheduled.' : '')}
        </p>

        <dl className="booking-stats" aria-label="Booking totals">
          {stats.map(({ type, label, count }) => (
            <div key={type}>
              <dt>{label}</dt>
              <dd>{count}</dd>
            </div>
          ))}
        </dl>

        <section className="booking-register" aria-labelledby="booking-register-title">
          <h2 className="sr-only" id="booking-register-title">Booking history</h2>
          <div className="booking-filters" role="tablist" aria-label="Booking categories">
            {groups.map(({ id, label }, index) => (
              <button
                type="button"
                key={id}
                ref={filter === id ? filterButton : undefined}
                id={`booking-tab-${id}`}
                role="tab"
                aria-controls="booking-register-results"
                aria-selected={filter === id}
                tabIndex={filter === id ? 0 : -1}
                onKeyDown={(event) => moveCategory(event, index)}
                onClick={() => selectFilter(id)}
              >
                {label}{id === 'upcoming' && ` (${bookingGroups.upcoming.length})`}
              </button>
            ))}
          </div>

          <div id="booking-register-results" role="tabpanel" aria-labelledby={`booking-tab-${filter}`} tabIndex={0}>
            <p className={bookingGroups[filter].length ? 'sr-only' : 'bookings-empty'} role="status">
              {bookingGroups[filter].length
                ? `${bookingGroups[filter].length} ${bookingGroups[filter].length === 1 ? 'session' : 'sessions'} shown.`
                : selectedGroup?.empty}
            </p>
            <div className="booking-register-list">
              {bookingGroups[filter].map((booking) => {
                const coach = coaches.find(({ id }) => id === booking.coachId)
                const manageable = Boolean(coach) && isManageable(booking, now)
                const showReschedule = manageable && rescheduleId === booking.id
                const panelId = `reschedule-${booking.id}`
                const status = filter === 'past' && booking.status === 'confirmed' ? 'completed' : booking.status
                const appointment = (
                  <p className="booking-entry-date">
                    <strong>{filter === 'upcoming' ? 'Due:' : 'Scheduled:'}</strong>
                    <time dateTime={new Date(booking.startAt).toISOString()}>{dateLabel.format(booking.startAt)}</time>
                    <span>{timeLabel.formatRange(booking.startAt, booking.endAt)}</span>
                  </p>
                )
                return (
                  <div className="booking-register-item" key={booking.id}>
                    <article className="booking-entry" aria-labelledby={`booking-${booking.id}`}>
                      <div className="booking-entry-head">
                        <span className="booking-entry-avatar" aria-hidden="true">
                          {coach?.name.split(' ').map((part) => part[0]).join('') ?? 'C'}
                          {coach && <RoundedMedia as="span" src={getCoachPortrait(coach.id)} alt="" variant="booking-history" />}
                        </span>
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
                        {appointment}
                        <dl className="booking-entry-facts">
                          <div><dt>Duration</dt><dd>{booking.duration} minutes</dd></div>
                          <div><dt>Reference</dt><dd>{booking.id}</dd></div>
                          {booking.goals && <div><dt>Session goals</dt><dd>{booking.goals}</dd></div>}
                          {booking.rescheduledFrom && <div><dt>Previously scheduled</dt><dd>{dateLabel.format(booking.rescheduledFrom.startAt)} · {timeLabel.formatRange(booking.rescheduledFrom.startAt, booking.rescheduledFrom.endAt)}</dd></div>}
                          {booking.cancellationReason && <div><dt>Cancellation reason</dt><dd>{reasonOptions.find(({ value }) => value === booking.cancellationReason)?.label}</dd></div>}
                        </dl>
                        {coach && manageable && (
                          <div className="booking-entry-actions">
                            <button className="action-link" type="button" aria-expanded={showReschedule} aria-controls={showReschedule ? panelId : undefined}
                              onClick={(event) => {
                                rescheduleTrigger.current = event.currentTarget
                                if (showReschedule) closeReschedule()
                                else setRescheduleId(booking.id)
                              }}>
                              Reschedule<span className="sr-only"> session with {coach.name}</span>
                            </button>
                            <button className="action-link booking-danger" type="button" aria-haspopup="dialog" onClick={(event) => openCancellation(booking, event.currentTarget)}>
                              Cancel<span className="sr-only"> session with {coach.name}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                    {coach && showReschedule && (
                      <InlineReschedule id={panelId} booking={booking} bookings={bookings} coach={coach}
                        onClose={closeReschedule} onSave={(draft, submittedAt) => {
                          onReschedule(booking.id, draft, submittedAt)
                          setFeedback('Booking rescheduled.')
                          closeReschedule()
                        }} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <Link className="action-link bookings-find" to="/book-a-slot">Book a Session</Link>

        <dialog className="booking-cancel-dialog" ref={setDialog} aria-labelledby="cancel-booking-title" aria-describedby="cancel-booking-detail" onClose={closeCancellation} onKeyDown={keepDialogTabFocus}>
          <div className="booking-cancel-heading">
            <h2 id="cancel-booking-title">Cancel this booking?</h2>
            <button className="booking-cancel-close" type="button" aria-label="Close cancellation dialog" onClick={() => dialog?.close()}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {cancelTarget && (
            <>
              <div className="booking-cancel-summary">
                <span className="booking-entry-avatar" aria-hidden="true">
                  {cancellationCoach?.name.split(' ').map((part) => part[0]).join('') ?? 'C'}
                  {cancellationCoach && <RoundedMedia as="span" src={getCoachPortrait(cancellationCoach.id)} alt="" variant="booking-history" />}
                </span>
                <div>
                  <p><strong>{cancellationCoach?.name ?? 'Coaching session'}</strong></p>
                  {cancellationCoach && <p>{cancellationCoach.topic} Coach</p>}
                  <p>
                    <time dateTime={new Date(cancelTarget.startAt).toISOString()}>{dateLabel.format(cancelTarget.startAt)}</time>
                    {' · '}{timeLabel.formatRange(cancelTarget.startAt, cancelTarget.endAt)}
                    {' · '}{cancelTarget.duration} min
                  </p>
                </div>
              </div>

              <p className="booking-cancel-explanation" id="cancel-booking-detail">
                This time will open up for other learners. Need a different time?{' '}
                <Link
                  to={{ pathname: '/book-a-slot', search: new URLSearchParams({ reschedule: cancelTarget.id }).toString() }}
                  onClick={() => dialog?.close()}
                >
                  Reschedule instead
                </Link>
              </p>

              <p className="booking-cancel-warning">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3 2 21h20L12 3Z" /><path d="M12 9v5m0 3v.25" />
                </svg>
                Cancelling a booking will release your reserved session.
              </p>

              <div className="booking-cancel-reason">
                <p>Reason for cancelling (optional)</p>
                <Dropdown
                  label="Reason for cancelling (optional)"
                  options={reasonOptions}
                  value={reason}
                  open={reasonOpen}
                  onOpenChange={setReasonOpen}
                  onChange={setReason}
                  portalContainer={dialog}
                />
              </div>

              <div className="booking-cancel-actions">
                {keepBooking}
                {cancelBooking}
              </div>
            </>
          )}
        </dialog>
      </main>
    </>
  )
}
