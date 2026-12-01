import { useRef } from 'react'
import { VIEWS, type ViewKey } from '../../../core/routing/views'
import { Icon } from '../../../ui/icon'
import { useViewsSheet } from './hooks/use-views-sheet'
import { ViewsSheet } from './views-sheet'
import './view-switcher.css'

interface ViewSwitcherProps {
  current: ViewKey
  attention: readonly ViewKey[]
}

export const ViewSwitcher = ({ current, attention }: ViewSwitcherProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { dialogRef, isOpen, open, close } = useViewsSheet(() => triggerRef.current?.focus())

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="view-switcher"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={open}
      >
        <span className="view-switcher__current">{VIEWS[current].label}</span>
        <span className="view-switcher__all">
          All views
          <Icon name="chevron-up" />
        </span>
      </button>
      <ViewsSheet dialogRef={dialogRef} current={current} attention={attention} onClose={close} />
    </>
  )
}
