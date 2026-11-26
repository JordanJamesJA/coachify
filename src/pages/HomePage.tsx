import DestinationLink from '../components/DestinationLink'
import RoundedMedia from '../components/RoundedMedia'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { home } from '../content/home'
import { site } from '../content/site'
import { usePageMotion } from '../hooks/usePageMotion'
import './HomePage.css'

const navigation = site.navigation.map((item) =>
  item.href === '/#contact' ? { ...item, href: home.contact.action.href } : item,
)

export default function HomePage() {
  const motion = usePageMotion<HTMLElement>()
  const { journey, hero, pulse, coaches, testimonial, closing, contact } = home

  return (
    <>
      <SiteHeader className="home-header" action={journey} navigation={navigation} />

      <main ref={motion} className="page-width home-page" id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <h1 data-motion-entrance id="hero-title">{hero.title}</h1>
          <div className="hero-visual">
            <div className="hero-frame" data-motion-entrance>
              <RoundedMedia {...hero.image} variant="hero" priority />
            </div>
          </div>
        </section>

        <section className="home-section pulse" data-motion-reveal aria-labelledby="pulse-title">
          <h2 id="pulse-title">{pulse.title}</h2>
          <p className="section-description">{pulse.description}</p>
          <RoundedMedia {...pulse.image} variant="wide" />
        </section>

        <section className="home-section split-layout" data-motion-reveal id="coaches" aria-labelledby="coaches-title">
          <div className="coach-copy">
            <h2 id="coaches-title">{coaches.title}</h2>
            <p className="section-description">{coaches.description}</p>
            <ol className="coach-steps" role="list">
              {coaches.steps.map((step, index) => (
                <li key={step}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  {step}
                </li>
              ))}
            </ol>
            <DestinationLink className="action-link" href={coaches.action.href}>
              {coaches.action.label}
            </DestinationLink>
          </div>
          <RoundedMedia {...coaches.image} variant="coach" />
        </section>

        <div className="home-section split-layout testimonial" data-motion-reveal>
          <RoundedMedia {...testimonial.image} variant="testimonial" />
          <figure className="testimonial-copy">
            <blockquote><p>“{testimonial.quote}”</p></blockquote>
            <figcaption>
              {testimonial.name}
              <span className="testimonial-role">{testimonial.role}</span>
            </figcaption>
          </figure>
        </div>

        <div className="home-section home-closing" data-motion-reveal>
          <RoundedMedia {...closing} variant="wide" />
        </div>

        <section className="contact" data-motion-reveal id="contact" tabIndex={-1} aria-labelledby="contact-title">
          <h2 id="contact-title">{contact.title}</h2>
          <p className="section-description">{contact.description}</p>
          <DestinationLink className="action-link" href={contact.action.href}>
            {contact.action.label}<span aria-hidden="true">↗</span>
          </DestinationLink>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
