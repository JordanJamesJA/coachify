import { assets } from '../assets'

export const home = {
  hero: {
    title: 'The right coach can change your direction.',
    description: 'Connect with experienced coaches who can help you build skills, gain confidence and take your next step.',
    image: { src: assets.images.hero, alt: 'Two people talking in a bright office' },
  },
  features: [
    { icon: '◎', title: 'Learn with purpose', description: 'Find expert guidance for the skills you want to build.' },
    { icon: '✓', title: 'Book with flexibility', description: 'Choose a session that fits your schedule and goals.' },
    { icon: '↗', title: 'Grow on your terms', description: 'Build confidence and make progress at your own pace.' },
  ],
  coaches: {
    title: 'Featured coaches',
    description: 'Find a coach who can help you take your next step.',
    action: { label: 'View all coaches', href: '/coaches' },
  },
  featured: {
    title: 'Not sure who to pick? Let us match you.',
    description: 'Start with an experienced coach who can help you focus on what you want to learn.',
    action: { label: 'Find my coach', href: '/coaches' },
  },
  testimonial: {
    quotes: [
      'I was skeptical, but Coachify has completely transformed the way I manage my business.',
      'The platform is so easy to use.',
      "I can't imagine running my company without it.",
    ],
    name: 'Nara Smith',
    role: 'Technical Skills Coach',
    image: { src: assets.images.testimonial, alt: '' },
  },
  contact: {
    title: 'Your next breakthrough starts with a conversation.',
    description: 'Schedule a quick meeting to learn how Coachify can help.',
    action: { label: 'Connect with us', href: '/contact' },
  },
}
