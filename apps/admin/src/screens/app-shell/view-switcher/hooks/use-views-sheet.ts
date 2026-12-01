import { useCallback, useRef, useState } from 'react'

export const useViewsSheet = (onClosed: () => void) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const onClosedRef = useRef(onClosed)
  onClosedRef.current = onClosed

  const open = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.removeAttribute('data-closing')
    dialog.showModal()
    setIsOpen(true)
  }, [])

  const close = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || !dialog.open || dialog.hasAttribute('data-closing')) return

    const finish = () => {
      dialog.removeAttribute('data-closing')
      dialog.close()
      setIsOpen(false)
      onClosedRef.current()
    }

    dialog.setAttribute('data-closing', '')
    const panel = dialog.querySelector<HTMLElement>('[data-sheet-panel]')
    if (!panel || getComputedStyle(panel).animationName === 'none') {
      finish()
      return
    }
    panel.addEventListener('animationend', finish, { once: true })
  }, [])

  return { dialogRef, isOpen, open, close } as const
}
