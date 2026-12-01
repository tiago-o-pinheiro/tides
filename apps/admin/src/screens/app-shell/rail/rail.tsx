import { useId } from 'react'
import { signOut } from '../../../core/session'
import { VIEW_GROUPS, VIEWS, type ViewKey } from '../../../core/routing/views'
import { AttentionMark } from '../../../ui/attention-mark'
import { Icon } from '../../../ui/icon'
import { TextButton } from '../../../ui/text-button'
import { ViewLink } from '../../../ui/view-link'
import { NAV_ICONS } from '../nav-icons'
import './rail.css'

interface RailProps {
  current: ViewKey
  attention: readonly ViewKey[]
}

export const Rail = ({ current, attention }: RailProps) => {
  const groupIdPrefix = useId()

  return (
    <nav className="rail" aria-label="Admin views">
      <div className="rail__brand">
        <Icon name="crescent" size="mark" />
        <span className="rail__brand-name">Tides admin</span>
      </div>

      {VIEW_GROUPS.map((group, index) => {
        const labelId = `${groupIdPrefix}-${index}`
        return (
          <div key={group.label ?? 'top'} className="rail__group">
            {group.label && (
              <p id={labelId} className="rail__group-label">
                {group.label}
              </p>
            )}
            <ul className="rail__list" aria-labelledby={group.label ? labelId : undefined}>
              {group.views.map((view) => (
                <li key={view}>
                  <ViewLink view={view} className="rail__item" isCurrent={view === current}>
                    <Icon name={NAV_ICONS[view]} size="nav" />
                    <span className="rail__item-label">{VIEWS[view].label}</span>
                    {attention.includes(view) && (
                      <>
                        <AttentionMark />
                        <span className="visually-hidden">needs attention</span>
                      </>
                    )}
                  </ViewLink>
                </li>
              ))}
            </ul>
          </div>
        )
      })}

      <div className="rail__foot">
        <p className="t-meta">Signed in with Google</p>
        <TextButton onClick={signOut}>Sign out</TextButton>
      </div>
    </nav>
  )
}
