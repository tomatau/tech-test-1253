import { type RowData } from '@/hooks/use-init-rows'
import { type GridApi } from 'ag-grid-community'

export function processValue(
  newValue: string | null | undefined,
  gridApi: GridApi<RowData[]>
): string {
  if (!newValue) return ''
  if (!newValue.startsWith('=')) return newValue

  let expression = newValue.slice(1)

  const cellReferences = expression.match(/[A-Z]+\d+/g)

  if (cellReferences) {
    cellReferences.forEach(ref => {
      const [col, row] = ref.match(/[A-Z]+|\d+/g)!
      const rowIndex = parseInt(row) - 1
      const colIndex = gridApi.getColumn(col)?.getColId() as string

      const rowNode = gridApi.getDisplayedRowAtIndex(rowIndex)!
      const cellValue = gridApi.getCellValue({ rowNode, colKey: colIndex })
      expression = expression.replace(ref, `${cellValue}`)
    })
  }

  try {
    const result = Function('"use strict";return (' + expression + ')')()
    return `${result}`
  } catch (error) {
    console.error(error)
    return newValue
  }
}
