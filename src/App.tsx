import './components/SiteLayout.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router'
import { cancelBooking, createMockBookings, rescheduleBooking } from './data/bookingManagement'
import BookSlotPage from './pages/BookSlotPage'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
import CoachDetailsPage from './pages/CoachDetailsPage'
import CoachesPage from './pages/CoachesPage'
import HomePage from './pages/HomePage'
import MyBookingsPage from './pages/MyBookingsPage'
import UserProfilePage from './pages/UserProfilePage'

function AppRoutes() {
  const { pathname, hash, key } = useLocation()
  const previousKey = useRef(key)
  const [bookings, setBookings] = useState(createMockBookings)

  useLayoutEffect(() => {
    const titles: Record<string, string> = { '/coaches': 'Coaches', '/book-a-slot': 'Book a Slot', '/my-bookings': 'My Bookings', '/success-state': 'Booking Confirmation', '/contact': 'Contact', '/user-profile': 'User Profile' }
    const title = titles[pathname] ?? (pathname.startsWith('/coaches/') ? 'Coach Details' : undefined)
    document.title = title ? `${title} | Coachify` : 'Coachify'
    const changed = previousKey.current !== key
    previousKey.current = key
    const target = hash ? document.getElementById(hash.slice(1)) : null

    if (target) {
      target.focus({ preventScroll: true })
      target.scrollIntoView()
    } else if (changed) {
      const main = document.getElementById('main-content')
      const heading = main?.querySelector('h1')?.textContent
      if (heading) main?.setAttribute('aria-label', heading)
      main?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [pathname, hash, key])

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        const main = document.getElementById('main-content')
        if (!main) return
        event.preventDefault()
        main.focus()
        main.scrollIntoView()
      }}>Skip to content</a>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/coaches" element={<CoachesPage />} />
        <Route path="/coaches/:coachId" element={<CoachDetailsPage bookings={bookings} />} />
        <Route path="/contact" element={
          <main className="page-width pending-route" id="main-content" tabIndex={-1}>
            <h1>Contact page pending</h1>
            <Link to="/">Back to Home</Link>
          </main>
        } />
        <Route path="/book-a-slot" element={
          <BookSlotPage bookings={bookings} onConfirm={(booking) => setBookings((current) =>
            booking.rescheduledFrom
              ? current.map((entry) => entry.id === booking.id ? booking : entry)
              : current.some(({ id }) => id === booking.id) ? current : [...current, booking],
          )} />
        } />
        <Route path="/success-state" element={<BookingConfirmationPage bookings={bookings} />} />
        <Route path="/user-profile" element={<UserProfilePage bookings={bookings} />} />
        <Route path="/my-bookings" element={
          <MyBookingsPage
            bookings={bookings}
            onCancel={(id, reason, now) => setBookings((current) => cancelBooking(current, id, now, reason))}
            onReschedule={(id, draft, now) => setBookings((current) =>
              current.map((booking) => booking.id === id
                ? rescheduleBooking(booking, draft, current, now) ?? booking
                : booking),
            )}
          />
        } />
        <Route path="*" element={
          <main className="page-width pending-route" id="main-content" tabIndex={-1}>
            <h1>Page not found</h1>
            <p>Check the address or return to the Coachify home page.</p>
            <Link className="action-link" to="/">Back to Home</Link>
          </main>
        } />
      </Routes>
    </>
  )
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}
