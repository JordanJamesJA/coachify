import { useRef, useState } from 'react'
import CoachCard from '../components/CoachCard'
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

export default function CoachesPage() {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(true)
  const [draft, setDraft] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const filterToggle = useRef<HTMLButtonElement>(null)
  const now = new Date()
  const lastDate = new Date(now)
  lastDate.setDate(now.getDate() + 7)
  const results = getCoachResults(query, applied, now)
  const count = [applied.topic, applied.period, applied.time, applied.coachId, applied.experience].filter(Boolean).length

  function updateFilter<K extends keyof CoachFilters>(key: K, value: CoachFilters[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }

  function clearFilters() {
    setDraft(emptyFilters)
    setApplied(emptyFilters)
  }

  function cancelFilters() {
    setDraft(applied)
    setExpanded(false)
    filterToggle.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <SiteHeader />
      <main className="page-width directory" id="main-content" tabIndex={-1}>
        <h1>The People Behind Your Progress</h1>
        <section aria-labelledby="directory-title">
          <h2 id="directory-title">Find a Coach</h2>
          <p className="directory-intro">
            Connect with experienced coaches who can help you understand challenging concepts,
            strengthen your skills and reach your academic goals.
          </p>

          <div className="directory-toolbar">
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
            <button type="button" className="filter-toggle" ref={filterToggle} aria-expanded={expanded} aria-controls="coach-filters" onClick={() => setExpanded(!expanded)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M3 4h18l-7 9v7l-4-2v-5z" />
              </svg>
              Filters
              {count > 0 && <span className="filter-count"><span className="sr-only"> active filters </span>{count}</span>}
            </button>
          </div>

          <form className="directory-filters" id="coach-filters" hidden={!expanded} onSubmit={(event) => {
            event.preventDefault()
            setApplied(draft)
          }}>
            <div className="filter-fields">
              <label>
                <span className="sr-only">Topic</span>
                <select value={draft.topic} onChange={(event) => updateFilter('topic', event.target.value)}>
                  <option value="">Any Topic</option>
                  {coachTopics.map((topic) => <option key={topic}>{topic}</option>)}
                </select>
              </label>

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
                    <input type="date" min={dateKey(now)} max={dateKey(lastDate)} required value={draft.date} onChange={(event) => updateFilter('date', event.target.value)} />
                  </label>
                )}
              </fieldset>

              <label>
                <span className="sr-only">Time of day</span>
                <select value={draft.time} onChange={(event) => {
                  const { value } = event.target
                  updateFilter('time', value === 'morning' || value === 'afternoon' ? value : '')
                }}>
                  <option value="">Any Time</option>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                </select>
              </label>

              <label>
                <span className="sr-only">Coach</span>
                <select value={draft.coachId} onChange={(event) => updateFilter('coachId', event.target.value)}>
                  <option value="">Any Coach</option>
                  {coaches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>

              <label>
                <span className="sr-only">Experience</span>
                <select value={draft.experience} onChange={(event) => updateFilter('experience', event.target.value)}>
                  <option value="">Any Experience</option>
                  <option value="5">5+ years</option>
                  <option value="8">8+ years</option>
                  <option value="10">10+ years</option>
                </select>
              </label>
            </div>
            <div className="filter-actions">
              <button className="filter-clear" type="button" onClick={clearFilters}>Clear Filters</button>
              <button className="filter-cancel" type="button" onClick={cancelFilters}>Cancel</button>
              <button type="submit">Apply Filters</button>
            </div>
          </form>

          <p role="status" className={results.length ? 'sr-only' : 'directory-empty'}>
            {results.length ? `${results.length} ${results.length === 1 ? 'coach' : 'coaches'} found.` : 'No coaches match your search and filters.'}
          </p>
          <div className="coach-grid">
            {results.map(({ coach, slots, matchingSlots }) => (
              <CoachCard key={coach.id} coach={coach} slots={slots} matchingSlots={matchingSlots} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
