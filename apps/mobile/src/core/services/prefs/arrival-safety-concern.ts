let arrivalSafetyConcern = false
let arrivalSupportOpen = false

export const markArrivalSafetyConcern = (): void => {
  arrivalSafetyConcern = true
}

export const takeArrivalSafetyConcern = (): boolean => {
  const value = arrivalSafetyConcern
  arrivalSafetyConcern = false
  return value
}

export const markArrivalSupportOpen = (): void => {
  arrivalSupportOpen = true
}

export const takeArrivalSupportOpen = (): boolean => {
  const value = arrivalSupportOpen
  arrivalSupportOpen = false
  return value
}
