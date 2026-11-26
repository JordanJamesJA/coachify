import { Link } from 'react-router'
import { getCoachPortrait } from '../assets'
import type { Coach } from '../data/coaches'
import RoundedMedia from './RoundedMedia'

const shortTime = new Intl.DateTimeFormat('en-US', {
  weekday: 'short', hour: 'numeric', minute: '2-digit',
})
const fullTime = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
})

type CoachCardProps = { coach: Coach; slots: Date[]; matchingSlots: Date[] }

export default function CoachCard({ coach, slots, matchingSlots }: CoachCardProps) {
  const nextSlot = matchingSlots[0]

  return (
    <article className="coach-card" aria-labelledby={`coach-${coach.id}`}>
      <RoundedMedia src={getCoachPortrait(coach.id)} alt="" variant="directory" />
      <p className="coach-experience">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="7" width="18" height="14" rx="3" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a25 25 0 0 0 18 0" />
        </svg>
        {coach.experience} years
      </p>
      <div className="coach-identity">
        <p>{coach.topic}<span className="coach-title-suffix"> Coach</span></p>
        <h3 id={`coach-${coach.id}`}>{coach.name}</h3>
      </div>
      <ul className="coach-skills" aria-label="Skills" role="list">
        {coach.skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>
      <p className="coach-description">{coach.description}</p>
      <div className="coach-availability">
        <span>{slots.length} {slots.length === 1 ? 'slot' : 'slots'} this week</span>
        {nextSlot && <span>Next: <time dateTime={nextSlot.toISOString()}>{shortTime.format(nextSlot)}</time></span>}
      </div>
      <details className="coach-times">
        <summary>
          View Availability<span className="sr-only"> for {coach.name}</span>
        </summary>
        {matchingSlots.length
          ? <ul>{matchingSlots.map((slot) => (
              <li key={slot.toISOString()}><time dateTime={slot.toISOString()}>{fullTime.format(slot)}</time></li>
            ))}</ul>
          : <p>No upcoming times.</p>}
        <Link className="action-link coach-book-link" to={{ pathname: '/book-a-slot', search: new URLSearchParams({ coach: coach.id }).toString() }}>
          Book Now<span className="sr-only"> with {coach.name}</span>
        </Link>
      </details>
    </article>
  )
}
