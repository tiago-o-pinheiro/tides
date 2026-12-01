import { useMemo, useState } from 'react'
import { createHazeClearanceRegistry } from '../lib/haze-clearance-registry'

export const useClearanceRegistry = () => {
  const [clearance, setClearance] = useState<number | null>(null)
  const registry = useMemo(() => createHazeClearanceRegistry(setClearance), [])
  return { clearance, registry } as const
}
