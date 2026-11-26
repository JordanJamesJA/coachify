import SiteHeader from './SiteHeader'

const myBookings = { label: 'My Bookings', href: '/my-bookings' }

const navigation = [
  { label: 'Coaches', href: '/coaches' },
  { label: 'Book a Slot', href: '/book-a-slot' },
  myBookings,
]

export default function BookingHeader({ floatingNavigation = false, minimal = false }: { floatingNavigation?: boolean; minimal?: boolean }) {
  return (
    <SiteHeader
      className={floatingNavigation ? 'booking-header--floating' : undefined}
      navigation={navigation}
      minimal={minimal}
      additionalMobileLinks={[myBookings]}
      endContent={
        <div className="booking-header-actions">
          <span role="img" aria-label="Notifications unavailable">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 9a6 6 0 0 0-12 0c0 6-2 8-2 8h16s-2-2-2-8M10 21h4M12 2v1" />
            </svg>
          </span>
          <span role="img" aria-label="Profile unavailable">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="7" r="3" /><path d="M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2z" />
            </svg>
          </span>
        </div>
      }
    />
  )
}
