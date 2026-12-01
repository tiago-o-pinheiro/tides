import { useEffect, useRef, useState } from 'react'
import type { PurchasesPackage } from 'react-native-purchases'
import {
  getTrialEligibility,
  type TrialEligibility,
} from '../../../../core/services/purchases'

export const useTrialEligibility = (
  pkg: PurchasesPackage | null,
): TrialEligibility => {
  const [byProduct, setByProduct] = useState<Record<string, TrialEligibility>>({})
  const productId = pkg?.product.identifier ?? null

  const pkgRef = useRef(pkg)
  pkgRef.current = pkg

  const requestedRef = useRef(new Set<string>())
  const mountedRef = useRef(true)
  useEffect(
    () => () => {
      mountedRef.current = false
    },
    [],
  )

  useEffect(() => {
    const current = pkgRef.current
    if (productId === null || current === null) return
    if (requestedRef.current.has(productId)) return
    requestedRef.current.add(productId)
    void getTrialEligibility(current).then((state) => {
      if (!mountedRef.current) return
      setByProduct((previous) => ({ ...previous, [productId]: state }))
    })
  }, [productId])

  if (productId === null) return 'unknown'
  return byProduct[productId] ?? 'unknown'
}
