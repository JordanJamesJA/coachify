import CoachCard from '../components/CoachCard'
import DestinationLink from '../components/DestinationLink'
import RoundedMedia from '../components/RoundedMedia'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { home } from '../content/home'
import { site } from '../content/site'
import { getUpcomingSlots } from '../data/coachDirectory'
import { coaches } from '../data/coaches'
import './HomePage.css'

const navigation = site.navigation.map((item) =>
  item.href === '/#contact' ? { ...item, href: home.contact.action.href } : item,
)
const featuredCoach = coaches[0]

export default function HomePage() {
  const { hero, features, coaches: directory, featured, testimonial, contact } = home
  const now = new Date()
  const featuredSlots = getUpcomingSlots(featuredCoach, now)

  return (
    <>
      <SiteHeader className="home-header" navigation={navigation} action={{ label: 'Start Your Journey', href: directory.action.href }} />

      <main className="page-width home-page" id="main-content" tabIndex={-1}>
        <section className="home-hero" aria-labelledby="hero-title">
          <div>
            <h1 id="hero-title">{hero.title}</h1>
            <p>{hero.description}</p>
            <div className="home-actions">
              <DestinationLink className="action-link" href="/coaches">Find a coach</DestinationLink>
              <DestinationLink className="action-link home-secondary" href="/book-a-slot">Book a slot</DestinationLink>
            </div>
          </div>
          <div className="home-hero-frame">
            <RoundedMedia {...hero.image} variant="hero" priority />
          </div>
        </section>

        <ul className="home-grid home-features" aria-label="Coaching benefits" role="list">
          {features.map(({ icon, title, description }) => (
            <li key={title}>
              <span className="home-feature-icon" aria-hidden="true">{icon}</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </li>
          ))}
        </ul>

        <section className="home-section" id="coaches" tabIndex={-1} aria-labelledby="coaches-title">
          <div className="home-section-heading">
            <div>
              <h2 id="coaches-title">{directory.title}</h2>
              <p>{directory.description}</p>
            </div>
            <DestinationLink className="action-link home-secondary" href={directory.action.href}>
              {directory.action.label}
            </DestinationLink>
          </div>
          <div className="home-grid">
            {coaches.slice(0, 3).map((coach) => {
              const slots = getUpcomingSlots(coach, now)
              return <CoachCard key={coach.id} coach={coach} slots={slots} matchingSlots={slots} />
            })}
          </div>
        </section>

        <section className="home-section home-featured" aria-labelledby="featured-title">
          <div>
            <p className="home-eyebrow">Coach spotlight</p>
            <h2 id="featured-title">{featured.title}</h2>
            <p>{featured.description}</p>
            <div className="home-actions">
              <DestinationLink className="action-link" href={featured.action.href}>{featured.action.label}</DestinationLink>
            </div>
            <p className="home-featured-meta">{featuredCoach.topic} · {featuredCoach.experience} years of experience</p>
          </div>
          <CoachCard coach={featuredCoach} slots={featuredSlots} matchingSlots={featuredSlots} />
        </section>

        <section className="home-section" aria-labelledby="testimonial-title">
          <div className="home-section-heading">
            <div>
              <h2 id="testimonial-title">What members say</h2>
              <p>Hear about the Coachify experience.</p>
            </div>
          </div>
          <figure>
            <blockquote className="home-grid home-quotes">
              {testimonial.quotes.map((quote) => <p key={quote}>{quote}</p>)}
            </blockquote>
            <figcaption className="home-attribution">
              <RoundedMedia {...testimonial.image} variant="testimonial" />
              <div>{testimonial.name}<span>{testimonial.role}</span></div>
            </figcaption>
          </figure>
        </section>

        <section className="home-section home-contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
          <h2 id="contact-title">{contact.title}</h2>
          <p>{contact.description}</p>
          <DestinationLink className="action-link home-secondary" href={contact.action.href}>
            {contact.action.label}
          </DestinationLink>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
