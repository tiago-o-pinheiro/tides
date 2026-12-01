import type { MouseEvent, ReactNode } from 'react'
import { locationStore } from '../../core/routing/location-store'
import { VIEWS, isPlainLeftClick, type ViewKey } from '../../core/routing/views'

interface ViewLinkProps {
  view: ViewKey
  children: ReactNode
  className?: string
  isCurrent?: boolean
  onNavigate?: () => void
}

export const ViewLink = ({
  view,
  children,
  className,
  isCurrent = false,
  onNavigate,
}: ViewLinkProps) => {
  const { path } = VIEWS[view]

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return
    event.preventDefault()
    locationStore.push(path)
    onNavigate?.()
  }

  return (
    <a
      href={path}
      className={className}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
    >
      {children}
    </a>
  )
}
