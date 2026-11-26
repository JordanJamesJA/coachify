import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { getCoachPortrait } from '../assets'
import BookingCalendar, { type CalendarDropdown } from '../components/BookingCalendar'
import Dropdown from '../components/Dropdown'
import RoundedMedia from '../components/RoundedMedia'
import BookingHeader from '../components/BookingHeader'
import { isManageable, rescheduleBooking } from '../data/bookingManagement'
import { coaches, type Coach } from '../data/coaches'
import {
  canBook, createDraft, getAvailability, getBookingDays, getTimeSlots, sessionDurations,
  type Booking, type SessionDuration,
} from '../data/booking'
import './BookSlotPage.css'

const goalsLimit = 200
const durationOptions = sessionDurations.map((value) => ({ value: String(value), label: `${value} min` }))
const featuredCoachIds = ['felix-chen', 'amara-bennet', 'jordan-ellis', 'daniel-chen']
const coachOrder = [
  ...featuredCoachIds.flatMap((id) => coaches.filter((coach) => coach.id === id)),
  ...coaches.filter(({ id }) => !featuredCoachIds.includes(id)),
]
const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const nextLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: false })

type BookSlotPageProps = { bookings: readonly Booking[]; onConfirm: (booking: Booking) => void }

function StepHeading({ step, mobileStep, id, children }: { step: number; mobileStep?: number; id: string; children: ReactNode }) {
  return (
    <h2 className="booking-step-title" id={id}>
      <span aria-hidden="true">
        <span className="booking-step-desktop">{step}</span>
        {mobileStep && <span className="booking-step-mobile">{mobileStep}</span>}
      </span>
      {children}
    </h2>
  )
}

export default function BookSlotPage(props: BookSlotPageProps) {
  const [params] = useSearchParams()
  const rescheduleId = params.get('reschedule')
  const original = props.bookings.find(({ id }) => id === rescheduleId)
  const coachId = original?.coachId ?? params.get('coach')
  const initialCoach = coaches.find(({ id }) => id === coachId)

  if (rescheduleId !== null && (!original || !initialCoach || !isManageable(original, new Date()))) {
    return (
      <>
        <BookingHeader />
        <main id="main-content" className="page-width book-page" tabIndex={-1}>
          <h1>Reschedule a Session</h1>
          <p className="booking-intro">This booking is no longer available to reschedule.</p>
          <Link className="action-link" to="/my-bookings">Back to My Bookings</Link>
        </main>
      </>
    )
  }

  return (
    <BookingForm
      key={rescheduleId ?? `new-${coachId ?? ''}`}
      {...props}
      initialCoach={initialCoach ?? coaches[0]}
      original={original}
    />
  )
}

function BookingForm({ bookings, onConfirm, initialCoach, original }: BookSlotPageProps & { initialCoach: Coach; original?: Booking }) {
  const navigate = useNavigate()
  const confirmationId = useRef<string>(null)
  const [openedAt] = useState(() => new Date())
  const [coach, setCoach] = useState(initialCoach)
  const [duration, setDuration] = useState<SessionDuration>(original?.duration ?? 45)
  const [date, setDate] = useState(() => {
    const days = getBookingDays(openedAt)
    const windows = getAvailability(initialCoach, openedAt)
    const conflicts = bookings.filter(({ id }) => id !== original?.id)
    const first = days.flatMap((day) => getTimeSlots(day, initialCoach.id, duration, windows, conflicts, openedAt))
      .find((slot) => slot.available && slot.startAt !== original?.startAt)
    return new Date(first?.startAt ?? openedAt.getTime())
  })
  const [startAt, setStartAt] = useState<number>()
  const [goals, setGoals] = useState(original?.goals ?? '')
  const [message, setMessage] = useState('')
  const [calendarKey, setCalendarKey] = useState(0)
  const [openDropdown, setOpenDropdown] = useState<CalendarDropdown | 'duration' | null>(null)

  const now = new Date()
  const days = getBookingDays(now)
  const windows = getAvailability(coach, now)
  const conflicts = original ? bookings.filter(({ id }) => id !== original.id) : bookings
  const slots = getOptions(date)
  const selected = slots.find((slot) => slot.startAt === startAt && slot.available)
  const next = days.flatMap(getOptions).find((slot) => slot.available)
  const orderedCoaches = original ? [initialCoach] : featuredCoachIds.includes(initialCoach.id)
    ? coachOrder
    : [initialCoach, ...coachOrder.filter(({ id }) => id !== initialCoach.id)]

  useEffect(() => {
    const bookingId = confirmationId.current
    if (bookingId && bookings.some(({ id, status }) => id === bookingId && status === 'confirmed')) {
      void navigate('/success-state', { replace: true, state: { bookingId } })
    }
  }, [bookings, navigate])

  function changeOpenDropdown(dropdown: CalendarDropdown | 'duration', open: boolean) {
    setOpenDropdown((current) => open ? dropdown : current === dropdown ? null : current)
  }

  function getOptions(day: Date) {
    return getTimeSlots(day, coach.id, duration, windows, conflicts, now).map((slot) =>
      slot.startAt === original?.startAt ? { ...slot, available: false } : slot,
    )
  }

  function chooseCoach(nextCoach: Coach) {
    if (nextCoach.id === coach.id) return

    const nextWindows = getAvailability(nextCoach, now)
    const nextSlot = days.flatMap((day) => getTimeSlots(day, nextCoach.id, duration, nextWindows, bookings, now)).find((slot) => slot.available)
    setCoach(nextCoach)
    if (nextSlot) {
      setDate(new Date(nextSlot.startAt))
      setCalendarKey((key) => key + 1)
    }
    setStartAt(undefined)
    setMessage('')
  }

  function confirmBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || confirmationId.current) return

    const currentTime = new Date()
    const draft = createDraft(coach.id, selected.startAt, duration, goals)

    if (original) {
      const updated = rescheduleBooking(original, draft, bookings, currentTime)
      if (updated) {
        onConfirm(updated)
        navigate('/my-bookings', { state: { bookingRescheduled: true }, replace: true })
      } else {
        setMessage('This booking could not be rescheduled. Check its status in My Bookings and try another time.')
        setStartAt(undefined)
      }
      return
    }

    if (!canBook(draft, getAvailability(coach, currentTime), bookings, currentTime)) {
      setMessage('That time is no longer available. Please select another time.')
      setStartAt(undefined)
      return
    }

    const id = crypto.randomUUID()
    confirmationId.current = id
    onConfirm({ ...draft, id, status: 'confirmed' })
  }

  return (
    <>
      <BookingHeader />
      <main id="main-content" className="page-width book-page" tabIndex={-1}>
        <h1>{original ? 'Reschedule a Session' : 'Book a Session'}</h1>
        <p className="booking-intro">{original ? 'Select a new day and time for this session.' : 'Select a coach, day and time.'}</p>

        <section className="booking-profile" aria-labelledby="booking-coach-name">
          <div className="booking-profile-title">
            <div className="booking-avatar" aria-hidden="true">
              <RoundedMedia src={getCoachPortrait(coach.id)} alt="" variant="booking" />
              <span>{coach.name.split(' ').map((part) => part[0]).join('')}</span>
            </div>
            <div>
              <h2 id="booking-coach-name">{coach.name}</h2>
              <p>{coach.topic} Coach</p>
            </div>
          </div>
          <p className="booking-profile-description">{coach.description}</p>
          <ul className="booking-skills" role="list" aria-label="Skills">
            {coach.skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
          <p className="booking-next">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <circle cx="12" cy="12" r="10" /><path d="M12 5v7l4 3" />
            </svg>
            {next ? <>Next available: <time dateTime={new Date(next.startAt).toISOString()}>{nextLabel.format(next.startAt)}</time></> : 'No upcoming times'}
          </p>
        </section>

        <form onSubmit={confirmBooking}>
          <div className="booking-steps">
            <section aria-labelledby="choose-coach">
              <StepHeading id="choose-coach" step={1}>{original ? 'Your Coach' : 'Choose a Coach'}</StepHeading>
              <ul className="booking-coaches" role="list">
                {orderedCoaches.map((option) => {
                  const isSelected = option.id === coach.id
                  return (
                    <li className="booking-coach-option" key={option.id}>
                      <div className="booking-coach-image">
                        <RoundedMedia src={getCoachPortrait(option.id)} alt="" variant="booking" />
                        <span>{option.experience} years</span>
                      </div>
                      <div className="booking-coach-details">
                        <p>{option.topic} Coach</p>
                        <strong>{option.name}</strong>
                        <button type="button" aria-pressed={isSelected} aria-label={isSelected ? `${option.name} selected` : `Book Now with ${option.name}`} onClick={() => chooseCoach(option)}>
                          {isSelected ? '✓ Selected' : 'Book Now'}
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="booking-day-step" aria-labelledby="pick-day">
              <StepHeading id="pick-day" step={2}>Pick a Day</StepHeading>
              <BookingCalendar
                key={calendarKey}
                days={days}
                selected={date}
                openDropdown={openDropdown === 'duration' ? null : openDropdown}
                onDropdownOpenChange={changeOpenDropdown}
                onSelect={(day) => {
                  setDate(day)
                  setStartAt(undefined)
                  setMessage('')
                }}
              />
            </section>

            <section aria-labelledby="pick-time">
              <StepHeading id="pick-time" step={3}>Pick a Time</StepHeading>
              <div className="booking-duration">
                <span>Session duration</span>
                <Dropdown
                  label="Session duration"
                  variant="compact"
                  value={String(duration)}
                  options={durationOptions}
                  open={openDropdown === 'duration'}
                  onOpenChange={(open) => changeOpenDropdown('duration', open)}
                  onChange={(value) => {
                    const minutes = sessionDurations.find((option) => option === Number(value))
                    if (minutes) setDuration(minutes)
                    setMessage('')
                    setStartAt(undefined)
                  }}
                />
              </div>
              <p className="booking-time-help">Times are shown in your local time zone.</p>
              <div className="booking-times" role="group" aria-label={`Time slots for ${dateLabel.format(date)}`}>
                {slots.map((slot) => {
                  const isSelected = slot.startAt === selected?.startAt
                  return (
                    <button
                      type="button"
                      key={slot.startAt}
                      aria-pressed={isSelected}
                      disabled={!slot.available}
                      onClick={() => {
                        setStartAt(slot.startAt)
                        setMessage('')
                      }}
                    >
                      <time dateTime={new Date(slot.startAt).toISOString()}>{timeLabel.format(slot.startAt)}</time>
                      {isSelected && <small>✓ Selected</small>}
                      {!slot.available && <small>Unavailable</small>}
                    </button>
                  )
                })}
              </div>

              <p className="sr-only" role="status">
                {selected
                  ? `Selected ${dateLabel.format(selected.startAt)}, ${timeLabel.formatRange(selected.startAt, selected.endAt)}, ${duration} minutes.`
                  : !slots.some((slot) => slot.available) ? 'No available times for this day and duration.' : ''}
              </p>
              <section aria-labelledby="booking-summary-title">
                <div className="booking-summary-mobile-heading">
                  <StepHeading id="summary-step" step={4}>Summary of Booking</StepHeading>
                </div>
                <div className="booking-summary">
                  <h3 id="booking-summary-title">Your booking</h3>
                  <dl>
                    <div><dt>Coach</dt><dd>{coach.name}</dd></div>
                    <div><dt>Date</dt><dd>{dateLabel.format(date)}</dd></div>
                    <div><dt>Time</dt><dd>{selected ? timeLabel.formatRange(selected.startAt, selected.endAt) : 'Select a time'}</dd></div>
                    <div><dt>Duration</dt><dd>{duration} min</dd></div>
                  </dl>
                  <button className="action-link" type="submit" disabled={!selected}>{original ? 'Confirm Reschedule' : 'Confirm Booking'}</button>
                  <p role="alert">{message}</p>
                </div>
              </section>
            </section>
          </div>

          <section className="booking-goals" aria-labelledby="session-goals">
            <StepHeading id="session-goals" step={4} mobileStep={5}>Session goals (optional)</StepHeading>
            <label htmlFor="booking-goals">What would you like to cover?</label>
            <textarea
              id="booking-goals"
              maxLength={goalsLimit}
              aria-describedby="booking-goals-count"
              placeholder="e.g. Review my CV before applying"
              value={goals}
              onChange={(event) => setGoals(event.target.value.slice(0, goalsLimit))}
            />
            <p className="booking-goals-meta">
              <span>Optional</span>
              <span id="booking-goals-count">{goals.length} / {goalsLimit}<span className="sr-only"> characters</span></span>
            </p>
          </section>
        </form>
        <p className="booking-note">You can reschedule or cancel from <Link to="/my-bookings">My Bookings</Link>.</p>
      </main>
    </>
  )
}
