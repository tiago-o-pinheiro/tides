export interface GroupableColumn {
  key: string
  group?: string
}

export type TopHeaderCell<Column> =
  | { kind: 'group'; label: string; span: number; key: string }
  | { kind: 'column'; column: Column }

export interface HeaderLayout<Column> {
  hasGroups: boolean
  top: Array<TopHeaderCell<Column>>
  grouped: Column[]
}

export const headerLayout = <Column extends GroupableColumn>(
  columns: readonly Column[],
): HeaderLayout<Column> => {
  const top: Array<TopHeaderCell<Column>> = []
  const grouped: Column[] = []

  columns.forEach((column) => {
    if (column.group === undefined) {
      top.push({ kind: 'column', column })
      return
    }
    grouped.push(column)
    const previous = top[top.length - 1]
    if (previous?.kind === 'group' && previous.label === column.group) {
      previous.span += 1
      return
    }
    top.push({ kind: 'group', label: column.group, span: 1, key: `group-${column.key}` })
  })

  return { hasGroups: grouped.length > 0, top, grouped }
}
