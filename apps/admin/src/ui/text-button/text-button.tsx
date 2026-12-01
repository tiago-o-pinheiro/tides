import type { ReactNode, Ref } from 'react'
import type { ViewKey } from '../../core/routing/views'
import { ViewLink } from '../view-link'
import './text-button.css'

type TextButtonProps = {
  children: ReactNode
} & (
  | { onClick: () => void; disabled?: boolean; ref?: Ref<HTMLButtonElement>; view?: never }
  | { view: ViewKey; onClick?: never; disabled?: never; ref?: never }
)

export const TextButton = (props: TextButtonProps) => {
  if (props.view !== undefined) {
    return (
      <ViewLink view={props.view} className="text-button">
        {props.children}
      </ViewLink>
    )
  }

  return (
    <button
      ref={props.ref}
      type="button"
      className="text-button"
      onClick={props.onClick}
      disabled={props.disabled ?? false}
    >
      {props.children}
    </button>
  )
}
