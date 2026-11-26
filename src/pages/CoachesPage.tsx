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
  const count = [applied.topic, applied.period, applied.time, applied.coachId, applied.experience].filter(Boolean).length

  function updateFilter<K extends keyof CoachFilters>(key: K, value: CoachFilters[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }

  function renderDropdown<Key extends DropdownKey>(key: Key, label: string) {
    return (
      <Dropdown<CoachFilters[Key]>
        label={label}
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
          </div>

          <form className="directory-filters" id="coach-filters" hidden={!expanded} onSubmit={(event) => {
            event.preventDefault()
            setOpenFilter(null)
            setApplied(draft)
          }}>
            <div className="filter-fields">
              {renderDropdown('topic', 'Topic')}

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

              {renderDropdown('time', 'Time of day')}

              {renderDropdown('coachId', 'Coach')}

              {renderDropdown('experience', 'Experience')}
            </div>
            <div className="filter-actions">
              <button className="filter-clear" data-idle={!count && !Object.values(draft).some(Boolean)} type="button" onClick={clearFilters}>Clear Filters</button>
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
