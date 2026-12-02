import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import BookingHeader from '../components/BookingHeader'
import { sessionDurations } from '../data/booking'
import { demoProfile } from '../data/demoProfile'
import { messageLimit, storeSupportRequest, supportSubjects, validateSupportRequest, type SupportErrors, type SupportFields } from '../data/supportRequests'
import './ContactPage.css'

const icons = {
  headset: 'M3 14v-2a9 9 0 0 1 18 0v2M3 13h2a2 2 0 0 1 2 2v3H5a2 2 0 0 1-2-2zM21 13h-2a2 2 0 0 0-2 2v3h2a2 2 0 0 0 2-2zM17 18c0 2-2 3-5 3',
  email: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm-2 2 9 6 9-6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 3',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 8a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 4h.01',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2z',
  settings: 'M10 3h4l1 3 3-1 2 3-2 3v2l2 3-2 3-3-1-1 3h-4l-1-3-3 1-2-3 2-3v-2L4 8l2-3 3 1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  chevron: 'm9 6 6 6-6 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
}

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

const helpCategories = [
  {
    id: 'booking', title: 'Booking & Scheduling', icon: 'help',
    questions: [
      { title: 'How do I book a session?', answer: <>Open <Link to="/book-a-slot">Book a Slot</Link>, choose a coach, date, duration and available time, then confirm your booking.</> },
      { title: 'How do I reschedule or cancel?', answer: <>In <Link to="/my-bookings">My Bookings</Link>, find your session under Upcoming. Choose Reschedule to pick a new slot or Cancel to release it. Both actions are available until the session starts.</> },
    ],
  },
  {
    id: 'coaches', title: 'Coaches & Sessions', icon: 'user',
    questions: [
      { title: 'How do I choose a coach?', answer: <>Browse the <Link to="/coaches">coach directory</Link>, open a coach’s profile to see their expertise and availability, and pick a slot when you’re ready.</> },
      { title: 'How long are sessions?', answer: <>Choose {new Intl.ListFormat('en', { type: 'disjunction' }).format(sessionDurations.map(String))} minutes when booking. Available times depend on the coach’s schedule and the duration you select.</> },
      { title: 'Where can I see upcoming sessions?', answer: <>See your next session on your <Link to="/user-profile">dashboard</Link>, or view all upcoming sessions in <Link to="/my-bookings">My Bookings</Link>.</> },
    ],
  },
  {
    id: 'account', title: 'Account & Settings', icon: 'settings',
    questions: [
      { title: 'What account preferences can I change?', answer: <>In <Link to="/user-profile">Account Settings on your dashboard</Link>, choose your device’s time zone or UTC for the next session’s display. Profile edits, email preferences and password changes are unavailable in the demo.</> },
    ],
  },
] as const

function QuickHelp() {
  const [expanded, setExpanded] = useState<string>()
  return (
    <section className="contact-card contact-help" aria-labelledby="contact-help-title">
      <h2 id="contact-help-title">Quick Help</h2>
      <p>Get answers to common questions.</p>
      <div className="contact-accordion">
        {helpCategories.map(({ id, title, icon, questions }) => (
          <div key={id}>
            <h3>
              <button type="button" id={`help-${id}-button`} aria-expanded={expanded === id} aria-controls={`help-${id}-panel`}
                onClick={() => setExpanded(expanded === id ? undefined : id)}>
                <Icon name={icon} />{title}<Icon name="chevron" />
              </button>
            </h3>
            <div id={`help-${id}-panel`} className="contact-answers" role="region" aria-labelledby={`help-${id}-button`} hidden={expanded !== id}>
              {questions.map(({ title: question, answer }) => (
                <div key={question}><h4>{question}</h4><p>{answer}</p></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const initialFields = { name: demoProfile.name, email: demoProfile.email, subject: '', message: '' }

function ContactForm() {
  const [fields, setFields] = useState<SupportFields>(initialFields)
  const [errors, setErrors] = useState<SupportErrors>({})
  const [status, setStatus] = useState<'idle' | 'saved' | 'failed'>('idle')
  const focusTarget = useRef<HTMLElement | null>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  const saved = useRef(false)

  useLayoutEffect(() => {
    focusTarget.current?.focus()
    focusTarget.current = null
  })

  function update(field: keyof SupportFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saved.current) return

    const controls = event.currentTarget.elements
    const email = controls.namedItem('email') as HTMLInputElement
    const nextErrors = validateSupportRequest(fields, !email.validity.typeMismatch)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      focusTarget.current = controls.namedItem(firstInvalid) as HTMLElement
      setErrors(nextErrors)
      setStatus('idle')
      return
    }

    focusTarget.current = feedback.current
    try {
      storeSupportRequest(fields)
      saved.current = true
      setStatus('saved')
    } catch {
      // Create a fresh render even if a previous attempt already showed this error.
      setErrors({})
      setStatus('failed')
    }
  }

  function describe(field: keyof SupportFields, extra?: string) {
    return [errors[field] ? `contact-${field}-error` : '', extra].filter(Boolean).join(' ') || undefined
  }

  function error(field: keyof SupportFields) {
    return errors[field] && <p className="contact-error" id={`contact-${field}-error`}>{errors[field]}</p>
  }

  return (
    <section className="contact-card contact-form-card" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title">Send Us a Message</h2>
      <form noValidate onSubmit={submit}>
        <fieldset disabled={status === 'saved'}>
          <legend className="sr-only">Support request</legend>
          <div className="contact-identity">
            <div className="contact-field">
              <label htmlFor="contact-name">Your Name <span aria-hidden="true">*</span></label>
              <input id="contact-name" name="name" autoComplete="name" required placeholder="Enter your name" value={fields.name}
                aria-invalid={!!errors.name} aria-describedby={describe('name')} onChange={(event) => update('name', event.target.value)} />
              {error('name')}
            </div>
            <div className="contact-field">
              <label htmlFor="contact-email">Email Address <span aria-hidden="true">*</span></label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="Enter your email" value={fields.email}
                aria-invalid={!!errors.email} aria-describedby={describe('email')} onChange={(event) => update('email', event.target.value)} />
              {error('email')}
            </div>
          </div>
          <div className="contact-field">
            <label htmlFor="contact-subject">Subject <span aria-hidden="true">*</span></label>
            <select id="contact-subject" name="subject" required value={fields.subject}
              aria-invalid={!!errors.subject} aria-describedby={describe('subject')} onChange={(event) => update('subject', event.target.value)}>
              <option value="" disabled>Select a topic</option>
              {supportSubjects.map((subject) => <option key={subject}>{subject}</option>)}
            </select>
            {error('subject')}
          </div>
          <div className="contact-field">
            <label htmlFor="contact-message">Message <span aria-hidden="true">*</span></label>
            <textarea id="contact-message" name="message" required maxLength={messageLimit} placeholder="Tell us more about your question, issue or feedback…" value={fields.message}
              aria-invalid={!!errors.message} aria-describedby={describe('message', 'contact-message-limit')} onChange={(event) => update('message', event.target.value)} />
            <span id="contact-message-limit" className="sr-only">Maximum {messageLimit} characters.</span>
            <p className="contact-count" aria-hidden="true">{fields.message.length} / {messageLimit}</p>
            {error('message')}
          </div>
        </fieldset>
        <p className="contact-demo-note" id="contact-storage-note">This prototype saves messages in this browser only. No message is sent to a support team.</p>
        <p className="contact-feedback" role="status" tabIndex={-1} ref={feedback} data-status={status}>
          {status === 'saved' && 'Your message was saved in this browser.'}
          {status === 'failed' && 'Your message could not be saved. Check that browser storage is available and try again.'}
        </p>
        {status === 'saved'
          ? <button type="button" className="action-link contact-submit" onClick={() => {
            focusTarget.current = document.getElementById('contact-name')
            saved.current = false
            setFields(initialFields)
            setErrors({})
            setStatus('idle')
          }}>Write another message<Icon name="arrow" /></button>
          : <button type="submit" className="action-link contact-submit" aria-describedby="contact-storage-note">Send Message<Icon name="arrow" /></button>}
      </form>
    </section>
  )
}

export default function ContactPage() {
  return (
    <>
      <BookingHeader className="contact-header" />
      <main className="contact-page" id="main-content" tabIndex={-1}>
        <div className="page-width contact-content">
          <div className="contact-intro">
            <p className="contact-kicker">Contact Us</p>
            <h1>We’re Here to Help</h1>
            <p>Have a question, need support, or want to share feedback?<br className="contact-intro-break" /> Use the form below to leave a message in this prototype.</p>
          </div>
          <div className="contact-columns">
            <ContactForm />
            <div className="contact-sidebar">
              <section className="contact-card contact-support" aria-labelledby="contact-support-title">
                <div className="contact-support-heading">
                  <span><Icon name="headset" /></span>
                  <div>
                    <h2 id="contact-support-title">Other Ways to Reach Us</h2>
                    <p>Example support details for this demo.</p>
                  </div>
                </div>
                <ul role="list">
                  <li><Icon name="email" /><span>support@coachify.example</span></li>
                  <li><Icon name="clock" /><span>Mon–Fri, 9:00 AM–6:00 PM (EST)</span></li>
                  <li><Icon name="bolt" /><span>Typical response within 1 business day</span></li>
                </ul>
              </section>
              <QuickHelp />
            </div>
          </div>
        </div>
      </main>
      <div className="contact-waves" aria-hidden="true" />
    </>
  )
}
