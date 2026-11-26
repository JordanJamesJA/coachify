import { assets } from '../assets'

export const home = {
  journey: { label: 'Start Your Journey', href: '/coaches' },
  hero: {
    title: 'The right coach can change your direction.',
    image: { src: assets.images.hero, alt: 'Two people talking in a bright office' },
  },
  pulse: {
    title: 'Revive with Pulse',
    description: 'Discover personalized coaching opportunities designed to help you learn, grow and take meaningful steps towards your future.',
    image: { src: assets.images.pulse, alt: 'Two people working across a table on blue laptops' },
  },
  coaches: {
    title: 'Find a Coach',
    description: 'Connect with experienced coaches, discover new opportunities and build the confidence to achieve your goals.',
    steps: ['Inspect Coach Availability', 'Book A Slot', 'Review Your Bookings', 'Cancel A Booking (Optional)'],
    action: { label: 'Discover More', href: '/coaches' },
    image: { src: assets.images.coach, alt: 'Portrait of the featured coach' },
  },
  testimonial: {
    quote: "I was skeptical, but Coachify has completely transformed the way I manage my business. The platform is so easy to use. I can't imagine running my company without it.",
    name: 'Nara Smith',
    role: 'Technical Skills Coach',
    image: { src: assets.images.testimonial, alt: '' },
  },
  contact: {
    title: 'Connect with us',
    description: 'Schedule a quick meeting to learn how Coachify can change your business interactions',
    action: { label: 'Learn More', href: '/contact' },
  },
  closing: { src: assets.images.closing, alt: 'Two colleagues reviewing a laptop together' },
}
