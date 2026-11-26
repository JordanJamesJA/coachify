type WeeklyAvailability = {
  count: number
  firstWeekday: 0 | 1 | 2 | 3 | 4 | 5 | 6
  firstHour: number
  firstMinute: 0 | 30
}

export type Coach = {
  id: string
  name: string
  topic: string
  experience: number
  skills: readonly string[]
  description: string
  availability: WeeklyAvailability
}

export const coaches: readonly Coach[] = [
  {
    id: 'felix-chen', name: 'Felix Chen', topic: 'Computer Science', experience: 8,
    skills: ['Programming', 'Algorithms', 'Comp Sci'],
    description: 'Specialises in programming fundamentals, algorithms and problem-solving.',
    availability: { count: 3, firstWeekday: 4, firstHour: 10, firstMinute: 30 },
  },
  {
    id: 'nara-smith', name: 'Nara Smith', topic: 'Technical Skills', experience: 4,
    skills: ['Software', 'Technology', 'Reasoning'],
    description: 'Helps learners build technical confidence and improve their digital skills.',
    availability: { count: 10, firstWeekday: 5, firstHour: 11, firstMinute: 0 },
  },
  {
    id: 'alphea-mcintosh', name: 'Alphea McIntosh', topic: 'Critical Thinking', experience: 5,
    skills: ['Logic', 'Analysis', 'Reasoning'],
    description: 'Develops logical reasoning, analytical thinking and problem-solving skills.',
    availability: { count: 8, firstWeekday: 1, firstHour: 9, firstMinute: 30 },
  },
  {
    id: 'amara-bennet', name: 'Amara Bennet', topic: 'Web Development', experience: 7,
    skills: ['HTML', 'CSS', 'JavaScript'],
    description: 'Guides learners in building websites and mastering web technologies.',
    availability: { count: 12, firstWeekday: 5, firstHour: 13, firstMinute: 0 },
  },
  {
    id: 'jordan-ellis', name: 'Jordan Ellis', topic: 'IT Fundamentals', experience: 3,
    skills: ['Hardware', 'Networking', 'Systems'],
    description: 'Covers computer systems, networking and essential IT concepts.',
    availability: { count: 9, firstWeekday: 2, firstHour: 10, firstMinute: 0 },
  },
  {
    id: 'priya-sharma', name: 'Priya Sharma', topic: 'Academic Success', experience: 9,
    skills: ['Study', 'Planning', 'Learning'],
    description: 'Helps learners improve study habits, organisation and learning strategies.',
    availability: { count: 14, firstWeekday: 5, firstHour: 10, firstMinute: 30 },
  },
  {
    id: 'daniel-chen', name: 'Daniel Chen', topic: 'Software Development', experience: 5,
    skills: ['Coding', 'Debugging', 'Software'],
    description: 'Strengthens coding skills, debugging and software development knowledge.',
    availability: { count: 7, firstWeekday: 1, firstHour: 14, firstMinute: 0 },
  },
  {
    id: 'naomi-campbell', name: 'Naomi Campbell', topic: 'Personal Development', experience: 6,
    skills: ['Leadership', 'Confidence', 'Diligence'],
    description: 'Builds confidence, communication and leadership skills.',
    availability: { count: 11, firstWeekday: 2, firstHour: 13, firstMinute: 30 },
  },
  {
    id: 'adam-hassan', name: 'Adam Hassan', topic: 'Data Analytics', experience: 10,
    skills: ['Data', 'Statistics', 'Analysis'],
    description: 'Teaches data interpretation, statistics and analytical techniques.',
    availability: { count: 8, firstWeekday: 3, firstHour: 10, firstMinute: 30 },
  },
]
