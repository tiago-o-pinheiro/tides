type BirthHolder = {
  astrologyEnabled: boolean
  birthDate: string | null
  birthTime: string | null
  birthPlace: string | null
}

export const holdsBirthData = (user: BirthHolder | null): boolean =>
  user !== null &&
  (user.astrologyEnabled ||
    user.birthDate !== null ||
    user.birthTime !== null ||
    user.birthPlace !== null)
