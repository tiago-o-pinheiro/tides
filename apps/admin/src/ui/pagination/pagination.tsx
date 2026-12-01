import { pagePosition, pageRangeText, type PageWindow } from './page-summary'
import './pagination.css'

interface PaginationProps {
  pageWindow: PageWindow
  disabled: boolean
  onPage: (page: number) => void
}

export const Pagination = ({ pageWindow, disabled, onPage }: PaginationProps) => {
  const { page, pageCount, hasPrevious, hasNext } = pagePosition(pageWindow)

  return (
    <nav className="pagination" aria-label="Pages">
      <p className="t-meta pagination__range" role="status">
        {pageRangeText(pageWindow)}
      </p>
      <div className="pagination__steps">
        <button
          type="button"
          className="pagination__button"
          disabled={disabled || !hasPrevious}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        <span className="t-meta">
          Page {page + 1} of {pageCount}
        </span>
        <button
          type="button"
          className="pagination__button"
          disabled={disabled || !hasNext}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  )
}
