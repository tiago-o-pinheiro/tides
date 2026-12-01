import { useState } from 'react'
import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { Plate } from '../../../ui/plate'
import { directoryQuery, PAGE_SIZE, type DirectoryState } from '../directory'
import { UserListPage } from './user-list-page'
import './user-list.css'

interface UserListProps {
  directory: DirectoryState
}

export const UserList = ({ directory }: UserListProps) => {
  const [pagesShown, setPagesShown] = useState(1)
  const lastPage = pagesShown - 1
  const lastPageQuery = useQuery(adminQueries.users(directoryQuery(directory, lastPage)))
  const lastPageData = lastPageQuery.data
  const hasMore =
    lastPageData !== undefined && lastPageData.offset + lastPageData.rows.length < lastPageData.total

  return (
    <Plate busy={lastPageQuery.isLoading}>
      <ul className="user-list" aria-label="Accounts">
        {Array.from({ length: pagesShown }, (_, page) => (
          <UserListPage key={page} directory={directory} page={page} />
        ))}
      </ul>
      {hasMore && (
        <button
          type="button"
          className="user-list__more"
          onClick={() => setPagesShown((shown) => shown + 1)}
        >
          Show the next {PAGE_SIZE}
        </button>
      )}
    </Plate>
  )
}
