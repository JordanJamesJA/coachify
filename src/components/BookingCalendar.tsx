import { useState, type KeyboardEvent } from 'react'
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
  const [focusedDay, setFocusedDay] = useState<string>()
  const year = shownMonth.getFullYear()
  const month = shownMonth.getMonth()
  const years = [...new Set(days.map((day) => day.getFullYear()))]
  const months = [...new Set(days.filter((day) => day.getFullYear() === year).map((day) => day.getMonth()))]
  const enabledDays = new Set(days.map(dateKey))
  const visibleDays = days.filter((day) => day.getMonth() === month && day.getFullYear() === year).map(dateKey)
  const tabStop = [focusedDay, dateKey(selected), visibleDays[0]].find((key) => key && visibleDays.includes(key))
  const firstWeekday = shownMonth.getDay()
  const monthLength = new Date(year, month + 1, 0).getDate()

  function moveDay(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    const offset = offsets[event.key]
    if (offset === undefined && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()

    const buttons = [...(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [])]
    const weekday = new Date(year, month, day).getDay()
    const inWeek = buttons.filter((button) => {
      const value = Number(button.dataset.day)
      return value >= day - weekday && value <= day + (6 - weekday)
    })
    const target = event.key === 'Home' ? inWeek[0] : event.key === 'End' ? inWeek.at(-1)
      : buttons.find((button) => Number(button.dataset.day) === day + offset)
    target?.focus()
  }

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

          function moveDay(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    const offset = offsets[event.key]
    if (offset === undefined && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()

    const buttons = [...(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [])]
    const weekday = new Date(year, month, day).getDay()
    const inWeek = buttons.filter((button) => {
      const value = Number(button.dataset.day)
      return value >= day - weekday && value <= day + (6 - weekday)
    })
    const target = event.key === 'Home' ? inWeek[0] : event.key === 'End' ? inWeek.at(-1)
      : buttons.find((button) => Number(button.dataset.day) === day + offset)
    target?.focus()
  }

  return (
            <button
              type="button"
              key={key}
              aria-label={`${dateLabel.format(day)}${enabled ? '' : ', outside booking window'}`}
              aria-pressed={isSelected}
              disabled={!enabled}
              tabIndex={enabled && key === tabStop ? 0 : -1}
              data-day={index + 1}
              onFocus={() => setFocusedDay(key)}
              onKeyDown={(event) => moveDay(event, index + 1)}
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
