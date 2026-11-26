import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { assets } from '../assets'
import { site } from '../content/site'
import { keepDialogTabFocus } from '../hooks/keepDialogTabFocus'
import DestinationLink from './DestinationLink'
import './SiteHeader.css'

type SiteHeaderProps = {
  action?: { label: string; href?: string }
  navigation?: typeof site.navigation
  endContent?: ReactNode
  className?: string
  minimal?: boolean
  additionalMobileLinks?: readonly { label: string; href: string }[]
}

function MenuIcon() {
  return (
    <svg className="site-header-menu-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path className="menu-line-top" d="M4 6h16" />
      <path className="menu-line-middle" d="M4 12h16" />
      <path className="menu-line-bottom" d="M4 18h16" />
    </svg>
  )
}

export default function SiteHeader({
  action, navigation = site.navigation, endContent, className, additionalMobileLinks = [], minimal = false,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const isClosing = useRef(false)
  const closeFallback = useRef(0)
  const destination = useRef<string>(undefined)
  const closeButton = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const menuId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const wordmark = assets.branding.wordmark ? <img src={assets.branding.wordmark} alt={site.brand} /> : site.brand

  useEffect(() => {
    if (!menuOpen) return

    const viewport = window.matchMedia('(width < 800px)')
    function closeOnWiderScreen(event: MediaQueryListEvent) {
      if (!event.matches) dialog.current?.close()
    }

    viewport.addEventListener('change', closeOnWiderScreen)
    return () => viewport.removeEventListener('change', closeOnWiderScreen)
  }, [menuOpen])
  useEffect(() => () => {
    window.clearTimeout(closeFallback.current)
    document.documentElement.style.removeProperty('--mobile-menu-scrollbar')
  }, [])

  function beginClose(href?: string) {
    if (!dialog.current?.open || isClosing.current) return

    isClosing.current = true
    destination.current = href
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.current.close()
      return
    }

    closeButton.current?.focus({ preventScroll: true })
    setClosing(true)
    // A transition can be interrupted when the viewport or motion preference changes.
    closeFallback.current = window.setTimeout(() => dialog.current?.close(), 350)
  }

  function handleClosed() {
    window.clearTimeout(closeFallback.current)
    isClosing.current = false
    setClosing(false)
    setMenuOpen(false)
    document.documentElement.style.removeProperty('--mobile-menu-scrollbar')
    const href = destination.current
    destination.current = undefined
    if (href) void navigate(href)
  }

  function selectLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      beginClose()
      return
    }
    event.preventDefault()
    beginClose(href)
  }

  const mobileLinks = [
    { label: 'Home', href: '/' },
    { label: 'Coach Availability', href: '/coaches' },
    { label: 'Book A Slot', href: '/book-a-slot' },
    { label: 'Contact Us', href: navigation.find(({ label }) => label === 'Contact Us')?.href ?? '/contact' },
    ...additionalMobileLinks,
  ]

  const navigationElement = (
    <nav aria-label="Main navigation">
      <ul className="navigation">
        {navigation.map(({ label, href }) => (
          <li key={label}>
            {href && !href.includes('#')
              ? <NavLink to={href} end>{label}</NavLink>
              : <DestinationLink href={href}>{label}</DestinationLink>}
          </li>
        ))}
      </ul>
    </nav>
  )
  const actionElement = endContent ?? (action && (
    <DestinationLink className="action-link" href={action.href}>
      {action.label}<span aria-hidden="true">↗</span>
    </DestinationLink>
  ))

  return (
    <>
      <header className={className ? `site-header page-width ${className}` : 'site-header page-width'} data-variant={minimal ? 'minimal' : undefined}>
        <Link className="wordmark" to="/">{wordmark}</Link>
        <button
          className="site-header-toggle"
          type="button"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-controls={menuId}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            if (!dialog.current || dialog.current.open || isClosing.current) return
            const root = document.documentElement
            root.style.setProperty('--mobile-menu-scrollbar', `${window.innerWidth - root.clientWidth}px`)
            dialog.current.showModal()
            closeButton.current?.focus({ preventScroll: true })
            dialog.current.scrollTop = 0
            setMenuOpen(true)
          }}
        >
          <MenuIcon />
        </button>
        <div className="site-header-menu">{!minimal && navigationElement}{actionElement}</div>
        <dialog
          className="mobile-navigation"
          id={menuId}
          ref={dialog}
          aria-label="Mobile navigation"
          data-closing={closing}
          onCancel={(event) => {
            event.preventDefault()
            beginClose()
          }}
          onClose={handleClosed}
          onKeyDown={keepDialogTabFocus}
          onTransitionEnd={(event) => {
            if (
              event.target === event.currentTarget && event.propertyName === 'opacity' &&
              isClosing.current && getComputedStyle(event.currentTarget).opacity === '0'
            ) {
              dialog.current?.close()
            }
          }}
        >
          <div className="mobile-navigation-heading">
            <Link className="wordmark" to="/" inert={closing} onClick={(event) => selectLink(event, '/')}>{wordmark}</Link>
            <button className="site-header-toggle" type="button" aria-label="Close navigation" ref={closeButton} onClick={() => beginClose()}>
              <MenuIcon />
            </button>
          </div>
          <nav aria-label="Main navigation" inert={closing}>
            <ul className="mobile-navigation-links">
              {mobileLinks.map(({ label, href }) => (
                <li key={href}><NavLink to={href} end onClick={(event) => selectLink(event, href)}>{label}</NavLink></li>
              ))}
            </ul>
          </nav>
          <Link className="action-link mobile-navigation-action" to="/contact" inert={closing} onClick={(event) => selectLink(event, '/contact')}>
            Learn More<span aria-hidden="true">↗</span>
          </Link>
        </dialog>
      </header>
    </>
  )
}
