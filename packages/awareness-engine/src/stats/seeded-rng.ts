export interface SeededRng {
  next: () => number
  nextInt: (maxExclusive: number) => number
}

export const fnv1a = (input: string): number => {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export const createSeededRng = (seed: string): SeededRng => {
  let state = fnv1a(seed)
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const nextInt = (maxExclusive: number): number => Math.floor(next() * maxExclusive)
  return { next, nextInt }
}
