import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { getCoachPortrait } from '../assets'
import CoachCard from '../components/CoachCard'
import RoundedMedia from '../components/RoundedMedia'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { home } from '../content/home'
import {
  getAvailability, getBookingDays, getTimeSlots, sessionDurations, type Booking, type SessionDuration,
} from '../data/booking'
import { dateKey, getUpcomingSlots } from '../data/coachDirectory'
import { coaches, type Coach } from '../data/coaches'
import './CoachDetailsPage.css'

const dayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
const durationLabel = new Intl.ListFormat('en-US', { type: 'disjunction' }).format(sessionDurations.map(String))

function Expertise({ skills }: { skills: readonly string[] }) {
  return <ul className="profile-expertise" aria-label="Skills" role="list">
    {skills.map((skill) => <li key={skill}>{skill}</li>)}
  </ul>
}

function BookingPanel({ coach, bookings, now }: { coach: Coach; bookings: readonly Booking[]; now: Date }) {
  const [duration, setDuration] = useState<SessionDuration>(45)
  const [selectedDay, setSelectedDay] = useState<string>()
  const [selectedTime, setSelectedTime] = useState<number>()
  const windows = getAvailability(coach, now)
  const days = getBookingDays(now).map((date) => ({
    key: dateKey(date),
    date,
    slots: getTimeSlots(date, coach.id, duration, windows, bookings, now).filter((slot) => slot.available),
  })).filter(({ slots }) => slots.length)
  const day = days.find(({ key }) => key === selectedDay) ?? days[0]
  const slot = day?.slots.find(({ startAt }) => startAt === selectedTime)
  const params = new URLSearchParams({ coach: coach.id })
  if (slot) {
    params.set('duration', String(duration))
    params.set('startAt', String(slot.startAt))
  }

  return (
    <aside className="profile-booking" aria-labelledby="profile-booking-title">
      <h2 id="profile-booking-title">Book with {coach.name.split(' ')[0]}</h2>
      <fieldset>
        <legend>Session length</legend>
        <div className="profile-options">
          {sessionDurations.map((minutes) => (
            <button type="button" key={minutes} aria-pressed={duration === minutes} onClick={() => {
              setDuration(minutes)
              setSelectedTime(undefined)
            }}>{minutes} min</button>
          ))}
        </div>
      </fieldset>
      {day ? (
        <>
          <fieldset>
            <legend>Available dates</legend>
            <div className="profile-options">
              {days.map(({ key, date }) => (
                <button type="button" key={key} aria-pressed={day.key === key} onClick={() => {
                  setSelectedDay(key)
                  setSelectedTime(undefined)
                }}>{dayLabel.format(date)}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Times for {dayLabel.format(day.date)}</legend>
            <div className="profile-options">
              {day.slots.map(({ startAt }) => (
                <button type="button" key={startAt} aria-pressed={slot?.startAt === startAt}
                  onClick={() => setSelectedTime(startAt)}>{timeLabel.format(startAt)}</button>
              ))}
            </div>
          </fieldset>
          <p className="profile-booking-note">Times are shown in your local time zone.</p>
        </>
      ) : <p role="status">No available times for this session length.</p>}
      <div className="profile-booking-actions">
        {slot
          ? <Link className="action-link" to={{ pathname: '/book-a-slot', search: params.toString() }}>Continue to booking</Link>
          : <button className="action-link" type="button" disabled>Continue to booking</button>}
        <Link className="action-link profile-booking-secondary" to={{ pathname: '/book-a-slot', search: new URLSearchParams({ coach: coach.id }).toString() }}>
          Open full booking form
        </Link>
      </div>
    </aside>
  )
}

export default function CoachDetailsPage({ bookings }: { bookings: readonly Booking[] }) {
  const { coachId } = useParams()
  const coach = coaches.find(({ id }) => id === coachId)
  const now = new Date()
  const portrait = coach && getCoachPortrait(coach.id)
  const testimonial = home.testimonial

  return (
    <>
      <SiteHeader className="profile-header" />
      <main className="page-width coach-profile-page" id="main-content" tabIndex={-1}>
        <Link className="profile-back" to="/coaches"><span aria-hidden="true">←</span> Back to coaches</Link>
        {coach ? (
          <>
            <section className="profile-banner" aria-labelledby="profile-name">
              {portrait
                ? <RoundedMedia src={portrait} alt="" variant="coach" />
                : <span className="profile-avatar" aria-hidden="true">{coach.name.split(' ').map((name) => name[0]).join('')}</span>}
              <div>
                <h1 id="profile-name">{coach.name}</h1>
                <p>{coach.topic} Coach · {coach.experience} years of experience</p>
                <Expertise skills={coach.skills} />
              </div>
            </section>

            <div className="profile-columns">
              <div className="profile-content">
                <section aria-labelledby="profile-about">
                  <h2 id="profile-about">About</h2>
                  <p>{coach.description}</p>
                </section>
                <section aria-labelledby="profile-skills">
                  <h2 id="profile-skills">Expertise</h2>
                  <Expertise skills={coach.skills} />
                </section>
                <section aria-labelledby="profile-sessions">
                  <h2 id="profile-sessions">How sessions work</h2>
                  <ul>
                    <li>Choose from {durationLabel} minutes.</li>
                    <li>Add your goals when booking so your coach knows what you want to cover.</li>
                    <li>Manage or reschedule your session from My Bookings.</li>
                  </ul>
                </section>
                <section aria-labelledby="profile-testimonials">
                  <h2 id="profile-testimonials">What members say about Coachify</h2>
                  <figure className="profile-testimonials">
                    <blockquote>
                      <p>{testimonial.quotes[0]}</p>
                      <p>{testimonial.quotes.slice(1).join(' ')}</p>
                    </blockquote>
                    <figcaption>{testimonial.name} · {testimonial.role}</figcaption>
                  </figure>
                </section>
              </div>
              <BookingPanel key={coach.id} coach={coach} bookings={bookings} now={now} />
            </div>

            <section className="profile-related" aria-labelledby="profile-related-title">
              <h2 id="profile-related-title">Coaches like {coach.name.split(' ')[0]}</h2>
              <div className="profile-related-grid">
                {coaches.filter(({ id }) => id !== coach.id).map((candidate) => ({
                  coach: candidate,
                  overlap: candidate.skills.filter((skill) => coach.skills.includes(skill)).length,
                })).sort((a, b) => b.overlap - a.overlap).slice(0, 3).map(({ coach: related }) => {
                  const slots = getUpcomingSlots(related, now)
                  return <CoachCard key={related.id} coach={related} slots={slots} matchingSlots={slots} linkToProfile />
                })}
              </div>
            </section>
          </>
        ) : (
          <section className="profile-missing">
            <h1>Coach not found</h1>
            <p>Browse the coach directory to find an available profile.</p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
