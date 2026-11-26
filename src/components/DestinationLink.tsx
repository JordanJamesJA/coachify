import { Link } from 'react-router'
import type { ReactNode } from 'react'

type DestinationLinkProps = {
  href?: string
  className?: string
  children: ReactNode
}

export default function DestinationLink({ href, className, children }: DestinationLinkProps) {
  if (href?.startsWith('/') && !href.startsWith('//')) {
    return <Link className={className} to={href}>{children}</Link>
  }

  if (href) return <a className={className} href={href}>{children}</a>

  return <span className={className} role="link" aria-disabled="true">{children}</span>
}
