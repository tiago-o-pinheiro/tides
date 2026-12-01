const normalize = (degree: number): number => ((degree % 360) + 360) % 360

/** Placidus house starts must make exactly one forward circuit of the zodiac. */
export const areHouseCuspsMonotonic = (cusps: readonly number[]): boolean => {
  if (cusps.length !== 12 || cusps.some((cusp) => !Number.isFinite(cusp))) return false

  let circuit = 0
  for (let i = 0; i < 12; i++) {
    const start = normalize(cusps[i]!)
    const end = normalize(cusps[(i + 1) % 12]!)
    const arc = (end - start + 360) % 360
    if (arc === 0) return false
    circuit += arc
  }
  return Math.abs(circuit - 360) < 1e-6
}
