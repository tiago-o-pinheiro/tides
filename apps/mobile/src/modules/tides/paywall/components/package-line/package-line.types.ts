export type PackageLineProps = {
  name: string
  price: string
  sub?: string
  caption?: string
  selected: boolean
  onSelect: () => void
  accessibilityLabel: string
}
