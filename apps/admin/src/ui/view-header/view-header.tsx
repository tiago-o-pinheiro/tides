import type { ReactNode } from 'react'
import './view-header.css'

interface ViewHeaderProps {
  title: string
  question: string
  slot?: ReactNode
}

export const ViewHeader = ({ title, question, slot }: ViewHeaderProps) => (
  <header className="view-header">
    <div className="view-header__titles">
      <h1 className="t-view-title">{title}</h1>
      <p className="t-view-question">{question}</p>
    </div>
    {slot && <div className="view-header__slot">{slot}</div>}
  </header>
)
