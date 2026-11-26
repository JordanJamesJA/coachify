import { useState } from 'react'
import { dateKey } from '../data/coachDirectory'
import Dropdown from './Dropdown'

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long' })
const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })
const weekdays = [
  ['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'],
]

export type CalendarDropdown = 'month' | 'year'

type BookingCalendarProps = {
  openDropdown: CalendarDropdown | null
  onDropdownOpenChange: (dropdown: CalendarDropdown, open: boolean) => void
  days: readonly Date[]
  selected: Date
  onSelect: (date: Date) => void
}

export default function BookingCalendar({ days, selected, onSelect, openDropdown, onDropdownOpenChange }: BookingCalendarProps) {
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
        <Dropdown
          label="Calendar month"
          variant="compact"
          value={String(month)}
          options={months.map((value) => ({ value: String(value), label: monthLabel.format(new Date(year, value, 1)) }))}
          open={openDropdown === 'month'}
          onOpenChange={(open) => onDropdownOpenChange('month', open)}
          onChange={(value) => setShownMonth(new Date(year, Number(value), 1))}
        />
        <Dropdown
          label="Calendar year"
          variant="compact"
          value={String(year)}
          options={years.map((value) => ({ value: String(value), label: String(value) }))}
          open={openDropdown === 'year'}
          onOpenChange={(open) => onDropdownOpenChange('year', open)}
          onChange={(value) => {
            const nextYear = Number(value)
            const firstDay = days.find((day) => day.getFullYear() === nextYear)
            if (firstDay) setShownMonth(new Date(nextYear, firstDay.getMonth(), 1))
          }}
        />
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
