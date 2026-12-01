import { useId, type FocusEvent, type PointerEvent, type ReactNode } from 'react'
import { DEFINITIONS, type DefinitionId } from './definitions'
import { useDefinitionPopover } from './hooks/use-definition-popover'
import './definition-popover.css'

type DefinitionPopoverProps = { children: ReactNode } & (
  | { id: DefinitionId; text?: never }
  | { text: string; id?: never }
)

const isMouse = (event: PointerEvent) => event.pointerType === 'mouse'

export const DefinitionPopover = (props: DefinitionPopoverProps) => {
  const tooltipId = useId()
  const { alignment, show, hide } = useDefinitionPopover()
  const text = props.id === undefined ? props.text : DEFINITIONS[props.id]

  return (
    <span
      className="definition"
      onPointerEnter={(event: PointerEvent<HTMLSpanElement>) => isMouse(event) && show(event.currentTarget)}
      onPointerLeave={(event) => isMouse(event) && hide()}
    >
      <button
        type="button"
        className="definition__term"
        aria-describedby={tooltipId}
        onFocus={(event: FocusEvent<HTMLButtonElement>) => show(event.currentTarget)}
        onBlur={hide}
        onClick={(event) => show(event.currentTarget)}
      >
        {props.children}
      </button>
      <span
        id={tooltipId}
        role="tooltip"
        className="definition__popover"
        data-open={alignment !== null}
        data-align={alignment ?? 'start'}
      >
        {text}
      </span>
    </span>
  )
}
