import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { createDraft, getAvailability, getBookingDays, getTimeSlots, sessionDurations, type Booking, type BookingDraft, type SessionDuration } from '../data/booking'
import { rescheduleBooking } from '../data/bookingManagement'
import { dateKey } from '../data/coachDirectory'
import type { Coach } from '../data/coaches'

const dayLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

type Props = {
  id: string
  booking: Booking
  bookings: readonly Booking[]
  coach: Coach
  onClose: () => void
  onSave: (draft: BookingDraft, now: Date) => void
}

export default function InlineReschedule({ id, booking, bookings, coach, onClose, onSave }: Props) {
  const title = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const [duration, setDuration] = useState<SessionDuration>(booking.duration)
  const [preferredDay, setPreferredDay] = useState('')
  const [startAt, setStartAt] = useState<number>()
  const [message, setMessage] = useState('')
  const now = new Date()
  const windows = getAvailability(coach, now)
  const otherBookings = bookings.filter(({ id }) => id !== booking.id)
  const days = getBookingDays(now).map((day) => ({
    day,
    key: dateKey(day),
    slots: getTimeSlots(day, coach.id, duration, windows, otherBookings, now)
      .filter((slot) => windows.some((window) => window.startAt <= slot.startAt && slot.endAt <= window.endAt))
      .map((slot) => ({ ...slot, available: slot.available && slot.startAt !== booking.startAt })),
  }))
  const activeDay = days.find(({ key, slots }) => key === preferredDay && slots.some(({ available }) => available))
    ?? days.find(({ slots }) => slots.some(({ available }) => available))
  const selected = activeDay?.slots.find((slot) => slot.startAt === startAt && slot.available)

  useLayoutEffect(() => title.current?.focus(), [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const submittedAt = new Date()
    const draft = createDraft(coach.id, selected.startAt, duration, booking.goals)
    if (!rescheduleBooking(booking, draft, bookings, submittedAt)) {
      setStartAt(undefined)
      setMessage('This time is no longer available. Choose another time.')
      return
    }
    onSave(draft, submittedAt)
  }

  return (
    <form className="inline-reschedule" id={id} aria-labelledby={titleId} onSubmit={submit}>
      <h3 id={titleId} ref={title} tabIndex={-1}>Reschedule with {coach.name}</h3>
      <p>Choose a new date and time. Times are shown in your local time zone.</p>
      <div className="inline-reschedule-fields">
        <label>
          Session date
          <select value={activeDay?.key ?? ''} disabled={!activeDay} onChange={(event) => {
            setPreferredDay(event.target.value)
            setStartAt(undefined)
            setMessage('')
          }}>
            {!activeDay && <option value="">No dates available</option>}
            {days.map(({ day, key, slots }) => (
              <option key={key} value={key} disabled={!slots.some(({ available }) => available)}>
                {dayLabel.format(day)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Duration
          <select value={duration} onChange={(event) => {
            const minutes = sessionDurations.find((value) => value === Number(event.target.value))
            if (!minutes) return
            setDuration(minutes)
            setStartAt(undefined)
            setMessage('')
          }}>
            {sessionDurations.map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
          </select>
        </label>
      </div>
      {activeDay ? (
        <fieldset className="inline-reschedule-times">
          <legend>Available times</legend>
          <div>
            {activeDay.slots.map((slot) => (
              <button key={slot.startAt} type="button" disabled={!slot.available} aria-pressed={slot.startAt === selected?.startAt}
                onClick={() => { setStartAt(slot.startAt); setMessage('') }}>
                {timeLabel.format(slot.startAt)}{!slot.available && <small>Unavailable</small>}
              </button>
            ))}
          </div>
        </fieldset>
      ) : <p role="status">No times are available for this duration.</p>}
      <div className="inline-reschedule-summary">
        <h4>New booking time</h4>
        <p>{coach.name} · {duration} minutes</p>
        <p role="status">{selected ? `${dayLabel.format(selected.startAt)} · ${timeLabel.formatRange(selected.startAt, selected.endAt)}` : 'Select a time to continue.'}</p>
        <button className="action-link" type="submit" disabled={!selected}>Confirm Reschedule</button>
      </div>
      {message && <p role="alert">{message}</p>}
      <button className="inline-reschedule-close" type="button" onClick={onClose}>Keep current booking</button>
    </form>
  )
}
