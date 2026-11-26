import { coaches, type Coach } from './coaches'

export type CoachFilters = {
  topic: string
  period: '' | 'today' | 'week' | 'date'
  date: string
  time: '' | 'morning' | 'afternoon'
  coachId: string
  experience: string
}

export const emptyFilters: CoachFilters = {
  topic: '', period: '', date: '', time: '', coachId: '', experience: '',
}

export const coachTopics = [...new Set(coaches.map(({ topic }) => topic))].sort()

export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function getUpcomingSlots({ availability }: Coach, now: Date) {
  const { count, firstWeekday, firstHour, firstMinute } = availability
  const slots: Date[] = []

  // Repeat the mock intervals each week, including slots that carry into the next day.
  const hoursPerDay = 18 - firstHour
  const daysSpanned = Math.floor((count - 1) / hoursPerDay)
  const offset = (firstWeekday - now.getDay() + 7) % 7
  const end = new Date(now)
  end.setDate(now.getDate() + 7)

  for (let day = offset - 7; day < 7; day += 7) {
    if (day + daysSpanned < 0) continue

    for (let index = 0; index < count; index++) {
      const slot = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day + Math.floor(index / hoursPerDay), firstHour + index % hoursPerDay, firstMinute)
      if (slot >= now && slot < end) slots.push(slot)
    }
  }

  return slots
}

export function getCoachResults(query: string, filters: CoachFilters, now: Date) {
  const terms = query.trim().toLowerCase().split(/\s+/)
  const today = dateKey(now)
  const sunday = new Date(now)
  sunday.setDate(now.getDate() + (7 - now.getDay()) % 7)
  const weekEnd = dateKey(sunday)

  return coaches.flatMap((coach) => {
    const searchable = [coach.name, coach.topic, ...coach.skills].join(' ').toLowerCase()
    if (
      !terms.every((term) => searchable.includes(term)) ||
      (filters.topic && filters.topic !== coach.topic) ||
      (filters.coachId && filters.coachId !== coach.id) ||
      coach.experience < Number(filters.experience)
    ) return []

    const slots = getUpcomingSlots(coach, now)
    const matchingSlots = slots.filter((slot) => {
      if (filters.period === 'today' && dateKey(slot) !== today) return false
      if (filters.period === 'week' && dateKey(slot) > weekEnd) return false
      if (filters.period === 'date' && dateKey(slot) !== filters.date) return false
      if (filters.time === 'morning' && slot.getHours() >= 12) return false
      if (filters.time === 'afternoon' && slot.getHours() < 12) return false
      return true
    })

    return matchingSlots.length || (!filters.period && !filters.time)
      ? [{ coach, slots, matchingSlots }]
      : []
  })
}
