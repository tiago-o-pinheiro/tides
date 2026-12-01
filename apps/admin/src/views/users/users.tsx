import { useReducer, useSyncExternalStore } from 'react'
import { desktopMedia } from '../../core/desktop-media'
import { VIEWS } from '../../core/routing/views'
import { DEFINITIONS } from '../../ui/definition-popover'
import { ViewHeader } from '../../ui/view-header'
import { AccountTotal } from './account-total'
import { DirectoryControls } from './directory-controls'
import { INITIAL_DIRECTORY, directoryReducer } from './directory'
import { UserList, userListKey } from './user-list'
import { UsersTable } from './users-table'
import './users.css'

export const UsersView = () => {
  const [directory, dispatch] = useReducer(directoryReducer, INITIAL_DIRECTORY)
  const isDesktop = useSyncExternalStore(desktopMedia.subscribe, desktopMedia.matches)

  return (
    <>
      <ViewHeader
        title={VIEWS.users.label}
        question={VIEWS.users.question}
        slot={<AccountTotal />}
      />
      <DirectoryControls directory={directory} dispatch={dispatch} isDesktop={isDesktop} />
      {isDesktop ? (
        <UsersTable directory={directory} dispatch={dispatch} />
      ) : (
        <UserList key={userListKey(directory)} directory={directory} />
      )}
      <p className="t-meta users__footnote">{DEFINITIONS['last-seen']}</p>
    </>
  )
}
