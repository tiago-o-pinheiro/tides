import { useId, type RefObject, type SyntheticEvent } from 'react'
import { signOut } from '../../../../core/session'
import { VIEW_GROUPS, VIEWS, type ViewKey } from '../../../../core/routing/views'
import { AttentionMark } from '../../../../ui/attention-mark'
import { Icon } from '../../../../ui/icon'
import { TextButton } from '../../../../ui/text-button'
import { ViewLink } from '../../../../ui/view-link'
import { NAV_ICONS } from '../../nav-icons'
import './views-sheet.css'

interface ViewsSheetProps {
  dialogRef: RefObject<HTMLDialogElement | null>
  current: ViewKey
  attention: readonly ViewKey[]
  onClose: () => void
}

export const ViewsSheet = ({ dialogRef, current, attention, onClose }: ViewsSheetProps) => {
  const titleId = useId()

  const closeOnEscape = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog ref={dialogRef} className="views-sheet" aria-labelledby={titleId} onCancel={closeOnEscape}>
      <div className="views-sheet__scrim" aria-hidden onClick={onClose} />
      <div className="views-sheet__panel" data-sheet-panel>
        <span className="views-sheet__grabber" aria-hidden />
        <div className="views-sheet__header">
          <h2 id={titleId} className="t-panel-title">
            All views
          </h2>
          <TextButton onClick={onClose}>Close</TextButton>
        </div>

        <nav className="views-sheet__nav" aria-labelledby={titleId}>
          {VIEW_GROUPS.map((group) => (
            <div key={group.label ?? 'top'} className="views-sheet__group">
              {group.label && <p className="views-sheet__group-label">{group.label}</p>}
              <ul className="views-sheet__list">
                {group.views.map((view) => (
                  <li key={view}>
                    <ViewLink
                      view={view}
                      className="views-sheet__item"
                      isCurrent={view === current}
                      onNavigate={onClose}
                    >
                      <Icon name={NAV_ICONS[view]} size="nav" />
                      <span className="views-sheet__item-label">{VIEWS[view].label}</span>
                      {attention.includes(view) && (
                        <span className="views-sheet__attention">
                          <AttentionMark />
                          Needs attention
                        </span>
                      )}
                    </ViewLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="views-sheet__foot">
          <TextButton onClick={signOut}>Sign out</TextButton>
        </div>
      </div>
    </dialog>
  )
}
