import { useRef, useState } from 'react'
import CoachCard from '../components/CoachCard'
import Dropdown, { type DropdownOption } from '../components/Dropdown'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { coaches } from '../data/coaches'
import { coachTopics, dateKey, emptyFilters, getCoachResults, type CoachFilters } from '../data/coachDirectory'
import './CoachesPage.css'

const periods = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'date', label: 'Pick a Date' },
] as const
const timeBlocks = [
  { value: 'morning', label: 'AM', name: 'Morning' },
  { value: 'afternoon', label: 'PM', name: 'Afternoon' },
] as const
const shortDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric' })
const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })

type DropdownKey = Exclude<keyof CoachFilters, 'period' | 'date'>

const dropdownOptions: { [Key in DropdownKey]: readonly DropdownOption<CoachFilters[Key]>[] } = {
  topic: [{ value: '', label: 'Any Topic' }, ...coachTopics.map((topic) => ({ value: topic, label: topic }))],
  time: [
    { value: '', label: 'Any Time' },
    { value: 'morning', label: 'Morning' },
    { value: 'afternoon', label: 'Afternoon' },
  ],
  coachId: [{ value: '', label: 'Any Coach' }, ...coaches.map(({ id, name }) => ({ value: id, label: name }))],
  experience: [
    { value: '', label: 'Any Experience' },
    { value: '5', label: '5+ years' },
    { value: '8', label: '8+ years' },
    { value: '10', label: '10+ years' },
  ],
}

export default function CoachesPage() {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(true)
  const [openFilter, setOpenFilter] = useState<DropdownKey | null>(null)
  const [draft, setDraft] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const filterToggle = useRef<HTMLButtonElement>(null)
  const now = new Date()
  const lastDate = new Date(now)
  lastDate.setDate(now.getDate() + 7)
  const results = getCoachResults(query, applied, now)
  const days = Array.from({ length: 8 }, (_, offset) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset),
  )
  const availableBlocks = new Set(
    getCoachResults(query, { ...draft, period: '', date: '', time: '' }, now).flatMap(({ slots }) =>
      slots.map((slot) => `${dateKey(slot)}-${slot.getHours() < 12 ? 'morning' : 'afternoon'}`),
    ),
  )
  const count = [applied.topic, applied.period, applied.time, applied.coachId, applied.experience].filter(Boolean).length

  function updateFilter<K extends keyof CoachFilters>(key: K, value: CoachFilters[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }

  function renderDropdown<Key extends DropdownKey>(key: Key, label: string) {
    return (
      <Dropdown<CoachFilters[Key]>
        label={label}
        className={draft[key] ? 'directory-filter-selected' : undefined}
        options={dropdownOptions[key]}
        value={draft[key]}
        open={expanded && openFilter === key}
        onOpenChange={(open) => setOpenFilter((current) => open ? key : current === key ? null : current)}
        onChange={(value) => updateFilter(key, value)}
      />
    )
  }

  function clearFilters() {
    setOpenFilter(null)
    setDraft(emptyFilters)
    setApplied(emptyFilters)
  }

  function cancelFilters() {
    setOpenFilter(null)
    setDraft(applied)
    setExpanded(false)
    filterToggle.current?.focus()
  }

  return (
    <>
      <SiteHeader className="directory-header" />
      <main className="page-width directory" id="main-content" tabIndex={-1}>
        <h1>The People Behind Your Progress</h1>
        <section aria-labelledby="directory-title">
          <h2 id="directory-title">Find a Coach</h2>
          <p className="directory-intro">
            Connect with experienced coaches who can help you understand challenging concepts,
            strengthen your skills and reach your academic goals.
          </p>

          <div className="directory-search" role="search" aria-label="Coach directory">
            <label className="sr-only" htmlFor="coach-search">Search by name, topic or skill</label>
            <input
              id="coach-search"
              type="search"
              placeholder="Search by name, topic or skill"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
            </svg>
          </div>

          <form className="directory-filters" onSubmit={(event) => {
            event.preventDefault()
            setOpenFilter(null)
            setApplied(draft)
          }}>
            <div className="filter-fields">
              <button type="button" className="filter-toggle" ref={filterToggle} aria-expanded={expanded} aria-controls="coach-filters" onClick={() => {
                setOpenFilter(null)
                setExpanded(!expanded)
              }}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M3 4h18l-7 9v7l-4-2v-5z" />
                </svg>
                Filters
                {count > 0 && <span className="filter-count"><span className="sr-only"> active filters </span>{count}</span>}
              </button>
              {expanded && <>
                {renderDropdown('topic', 'Topic')}
                {renderDropdown('time', 'Time of day')}
                {renderDropdown('coachId', 'Coach')}
                {renderDropdown('experience', 'Experience')}
              </>}
            </div>
            <div className="directory-availability" id="coach-filters" hidden={!expanded}>
              <section className="availability-selector" aria-labelledby="availability-title">
                <h3 id="availability-title">Find a time that works</h3>
                <p>Choose a date and time block to see which coaches are available.</p>
                <fieldset className="filter-period">
                  <legend className="sr-only">Availability date</legend>
                  <div className="period-options">
                    {periods.map(({ value, label }) => (
                      <label key={value}>
                        <input className="sr-only" type="radio" name="period" value={value} checked={draft.period === value} onChange={() => updateFilter('period', value)} />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                  {draft.period === 'date' && (
                    <label className="filter-date">
                      <span className="sr-only">Selected date</span>
                      <input type="date" min={dateKey(now)} max={dateKey(lastDate)} required={expanded} value={draft.date} onChange={(event) => updateFilter('date', event.target.value)} />
                    </label>
                  )}
                </fieldset>

                <div className="availability-blocks" role="group" aria-label="Available time blocks">
                  {days.map((day) => {
                    const date = dateKey(day)
                    return (
                      <div className="availability-day" key={date}>
                        <span>{shortDate.format(day)}</span>
                        {timeBlocks.map(({ value, label, name }) => {
                          const selected = draft.period === 'date' && draft.date === date && draft.time === value
                          return (
                            <button key={value} type="button" aria-label={`${fullDate.format(day)}, ${name}`}
                              aria-pressed={selected} disabled={!selected && !availableBlocks.has(`${date}-${value}`)}
                              onClick={() => setDraft((current) => ({ ...current, period: 'date', date, time: value }))}>
                              {label}{selected && <span aria-hidden="true"> ✓</span>}
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
                <div className="filter-actions">
                  <button type="button" onClick={clearFilters}>Clear Filters</button>
                  <button className="filter-cancel" type="button" onClick={cancelFilters}>Cancel</button>
                  <button type="submit">Apply Filters</button>
                </div>
              </section>
              <aside className="directory-guide" aria-labelledby="guide-title">
                <h3 id="guide-title">Not sure who to pick?</h3>
                <p>Start with the topic or skill you want to build. Use the availability filters to find a coach who fits your schedule.</p>
                <p>Review a coach’s skills and next available time, then choose Book Now to see all bookable slots.</p>
              </aside>
            </div>
          </form>

          <p role="status" className={results.length ? 'sr-only' : 'directory-empty'}>
            {results.length ? `${results.length} ${results.length === 1 ? 'coach' : 'coaches'} found.` : 'No coaches match your search and filters.'}
          </p>
          <div className="coach-grid">
            {results.map(({ coach, slots, matchingSlots }) => (
              <CoachCard key={coach.id} coach={coach} slots={slots} matchingSlots={matchingSlots} linkToProfile />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
