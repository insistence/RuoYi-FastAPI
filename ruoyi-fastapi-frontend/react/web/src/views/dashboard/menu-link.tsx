import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export default function MenuLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: ReactNode
}) {
  return /^https?:/.test(href) ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {children}
    </a>
  ) : (
    <Link
      to={href}
      className={className}
    >
      {children}
    </Link>
  )
}
