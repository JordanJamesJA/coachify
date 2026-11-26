import { useState } from 'react'
import { dateKey } from '../data/coachDirectory'

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long' })
const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })
const weekdays = [
  ['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'],
]

type BookingCalendarProps = {
  days: readonly Date[]
  selected: Date
  onSelect: (date: Date) => void
}

export default function BookingCalendar({ days, selected, onSelect }: BookingCalendarProps) {
  const [shownMonth, setShownMonth] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1))
  const year = shownMonth.getFullYear()
  const month = shownMonth.getMonth()
  const years = [...new Set(days.map((day) => day.getFullYear()))]
  const months = [...new Set(days.filter((day) => day.getFullYear() === year).map((day) => day.getMonth()))]
  const enabledDays = new Set(days.map(dateKey))
  const firstWeekday = shownMonth.getDay()
  const monthLength = new Date(year, month + 1, 0).getDate()

  return (
    <div className="booking-calendar">
      <div className="calendar-controls">
        <label>
          <span className="sr-only">Calendar month</span>
          <select value={month} onChange={(event) => setShownMonth(new Date(year, Number(event.target.value), 1))}>
            {months.map((value) => <option key={value} value={value}>{monthLabel.format(new Date(year, value, 1))}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Calendar year</span>
          <select value={year} onChange={(event) => {
            const nextYear = Number(event.target.value)
            const firstDay = days.find((day) => day.getFullYear() === nextYear)
            if (firstDay) setShownMonth(new Date(nextYear, firstDay.getMonth(), 1))
          }}>
            {years.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>

      <div className="calendar-days" role="group" aria-label={`${monthLabel.format(shownMonth)} ${year}`}>
        {weekdays.map(([short, full]) => <abbr key={full} title={full}>{short}</abbr>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
        {Array.from({ length: monthLength }, (_, index) => {
          const day = new Date(year, month, index + 1)
          const key = dateKey(day)
          const isSelected = key === dateKey(selected)
          const enabled = enabledDays.has(key)

          return (
            <button
              type="button"
              key={key}
              aria-label={`${dateLabel.format(day)}${enabled ? '' : ', outside booking window'}`}
              aria-pressed={isSelected}
              disabled={!enabled}
              onClick={() => onSelect(day)}
            >
              {index + 1}{isSelected && <span aria-hidden="true">✓</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
