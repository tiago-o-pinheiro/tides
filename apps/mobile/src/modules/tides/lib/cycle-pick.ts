export const cyclePick = <T,>(options: readonly [T, ...T[]], index: number): T => {
  const bounded = ((index % options.length) + options.length) % options.length
  return options[bounded] ?? options[0]
}
