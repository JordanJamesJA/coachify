import { useState } from 'react'
import { Link } from 'react-router'
import { getCoachPortrait } from '../assets'
import BookingHeader from '../components/BookingHeader'
import RoundedMedia from '../components/RoundedMedia'
import type { Booking } from '../data/booking'
import { getBookingGroups, isManageable } from '../data/bookingManagement'
import { coaches } from '../data/coaches'
import './UserProfilePage.css'

const demoProfile = { name: 'Aniya Harvey', email: 'aniya@school.example', initials: 'AH' }
const stages = ['Booked', 'Prepare', 'Session', 'Follow-up']
const tasks = ['Set your goal', 'Add a question for your coach', 'Add to your calendar']
const destinations = [
  { label: 'Find a Coach', detail: 'Browse available coaches', to: '/coaches' },
  { label: 'My Bookings', detail: 'View and manage sessions', to: '/my-bookings' },
  { label: 'Book a Slot', detail: 'Choose a day and time', to: '/book-a-slot' },
  { label: 'Help', detail: 'Visit the contact page', to: '/contact' },
]

function NextSession({ booking, timeZone, now }: { booking: Booking; timeZone?: string; now: Date }) {
  const [completed, setCompleted] = useState<readonly boolean[]>(() => [Boolean(booking.goals?.trim()), false, false])
  const coach = coaches.find(({ id }) => id === booking.coachId)
  const portrait = coach && getCoachPortrait(coach.id)
  const initials = coach?.name.split(' ').map((part) => part[0]).join('') ?? 'C'
  const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone })
  const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone })
  const confirmed = booking.status === 'confirmed'
  const activeStage = !confirmed ? 0 : booking.startAt <= now.getTime() ? 2 : 1

  return (
    <article className="dashboard-session">
      <div className="dashboard-session-header">
        <span className="dashboard-avatar" aria-hidden="true">
          {initials}
          {portrait && <RoundedMedia as="span" src={portrait} alt="" variant="booking-history" />}
        </span>
        <div>
          <h3>{coach?.name ?? 'Coaching session'}</h3>
          {coach && <p>{coach.topic} Coach</p>}
        </div>
        <span className="dashboard-status" data-status={booking.status}>{booking.status}</span>
      </div>
      <p className="dashboard-session-time">
        <time dateTime={new Date(booking.startAt).toISOString()}>{dateLabel.format(booking.startAt)} · {timeLabel.formatRange(booking.startAt, booking.endAt)}</time>
        {' · '}Meeting format to be confirmed
      </p>
      <ol className="dashboard-progress" aria-label="Session progress" role="list">
        {stages.map((stage, index) => (
          <li key={stage} aria-current={index === activeStage ? 'step' : undefined} data-complete={index < activeStage}>
            <span aria-hidden="true">{index < activeStage ? '✓' : index + 1}</span>
            {stage}{index < activeStage && <span className="sr-only"> complete</span>}
          </li>
        ))}
      </ol>
      <fieldset className="dashboard-checklist">
        <legend className="sr-only">Session preparation checklist</legend>
        <p role="status"><strong>Get ready · {completed.filter(Boolean).length} of {tasks.length} done</strong></p>
        {tasks.map((label, index) => (
          <label key={label}>
            <input type="checkbox" checked={completed[index]} onChange={(event) => {
              const checked = event.target.checked
              setCompleted((current) => current.map((value, task) => task === index ? checked : value))
            }} />
            {label}
          </label>
        ))}
      </fieldset>
      {coach && isManageable(booking, now) && (
        <div className="dashboard-session-actions">
          <Link className="action-link" to={{ pathname: '/book-a-slot', search: new URLSearchParams({ reschedule: booking.id }).toString() }}>Reschedule</Link>
          <Link className="action-link dashboard-cancel" to="/my-bookings" state={{ cancelBookingId: booking.id }}>Cancel</Link>
        </div>
      )}
    </article>
  )
}

export default function UserProfilePage({ bookings }: { bookings: readonly Booking[] }) {
  const [timeZone, setTimeZone] = useState('')
  const now = new Date()
  const next = getBookingGroups(bookings, now).upcoming[0]

  return (
    <>
      <BookingHeader className="dashboard-header" />
      <main className="page-width dashboard-page" id="main-content" tabIndex={-1}>
        <h1>Welcome back, {demoProfile.name}</h1>
        <p className="dashboard-intro">View what’s coming up and find where to go next.</p>

        <div className="dashboard-columns">
          <div className="dashboard-column">
            <section aria-labelledby="dashboard-next">
              <h2 id="dashboard-next">Next session</h2>
              {next
                ? <NextSession key={next.id} booking={next} timeZone={timeZone || undefined} now={now} />
                : <div className="dashboard-session"><p>You have no upcoming sessions.</p><Link className="action-link" to="/book-a-slot">Book a Slot</Link></div>}
            </section>
            <nav aria-labelledby="dashboard-destinations">
              <h2 id="dashboard-destinations">Go to</h2>
              <div className="dashboard-destinations">
                {destinations.map(({ label, detail, to }) => (
                  <Link key={to} to={to}><strong>{label}</strong><span>{detail}</span></Link>
                ))}
              </div>
            </nav>
          </div>

          <div className="dashboard-column">
            <section aria-labelledby="dashboard-settings">
              <h2 id="dashboard-settings">Account Settings</h2>
              <div className="dashboard-settings-card" aria-describedby="dashboard-account-note">
                <div className="dashboard-account-row">
                  <div className="dashboard-account-identity">
                    <span className="dashboard-avatar" aria-hidden="true">{demoProfile.initials}</span>
                    <div><h3>{demoProfile.name}</h3><p>{demoProfile.email}</p></div>
                  </div>
                  <button className="action-link" type="button" disabled>Edit</button>
                </div>
                <p className="dashboard-account-note" id="dashboard-account-note">Demo profile. Account changes and emails are unavailable.</p>
                <label className="dashboard-account-row">
                  <span><strong>Session reminders</strong><small>Email before a session</small></span>
                  <input className="dashboard-toggle" type="checkbox" role="switch" disabled />
                </label>
                <label className="dashboard-account-row">
                  <span><strong>Booking updates</strong><small>Confirmations, changes and cancellations</small></span>
                  <input className="dashboard-toggle" type="checkbox" role="switch" disabled />
                </label>
                <label className="dashboard-time-zone">
                  <strong>Time zone</strong>
                  <select value={timeZone} onChange={(event) => setTimeZone(event.target.value)} aria-describedby="dashboard-time-zone-note">
                    <option value="">Automatic (use my device)</option>
                    <option value="UTC">UTC</option>
                  </select>
                  <small id="dashboard-time-zone-note">Applies to the session time on this dashboard.</small>
                </label>
                <div className="dashboard-account-row">
                  <span><strong>Password</strong><small>Change your sign-in password</small></span>
                  <button className="action-link" type="button" disabled>Change</button>
                </div>
              </div>
            </section>
            <section className="dashboard-logout" aria-labelledby="dashboard-logout">
              <h2 id="dashboard-logout">Finished for now?</h2>
              <p>Sign-in and logout are unavailable in this demo.</p>
              <button className="action-link" type="button" disabled>Log Out</button>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
