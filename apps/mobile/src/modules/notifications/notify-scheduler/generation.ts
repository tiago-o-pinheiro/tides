let generation = 0

export const currentScheduleGeneration = (): number => generation

export const bumpScheduleGeneration = (): number => {
  generation += 1
  return generation
}
