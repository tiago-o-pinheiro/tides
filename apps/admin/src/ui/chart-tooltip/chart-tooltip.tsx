import './chart-tooltip.css'

interface TooltipEntry {
  payload?: unknown
}

interface ChartTooltipProps<Row> {
  active?: boolean
  payload?: readonly TooltipEntry[]
  lines: (row: Row) => readonly string[]
}

export const ChartTooltip = <Row,>({ active, payload, lines }: ChartTooltipProps<Row>) => {
  const row = payload?.[0]?.payload as Row | undefined
  if (!active || row === undefined) return null
  const [heading, ...rest] = lines(row)

  return (
    <div className="chart-tooltip">
      {heading && <p className="chart-tooltip__heading">{heading}</p>}
      {rest.map((line) => (
        <p key={line} className="chart-tooltip__line">
          {line}
        </p>
      ))}
    </div>
  )
}
