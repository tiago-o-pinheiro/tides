import { useContext, useEffect, useId } from 'react'
import { HazeClearanceContext } from '../haze-clearance-context'

export const useHazeClearance = (clearance: number | null): void => {
  const registry = useContext(HazeClearanceContext)
  const owner = useId()
  const placed = clearance !== null

  useEffect(() => {
    if (registry === null || !placed) return undefined
    return () => registry.release(owner)
  }, [registry, owner, placed])

  useEffect(() => {
    if (registry !== null && clearance !== null) registry.place(owner, clearance)
  }, [registry, owner, clearance])
}
