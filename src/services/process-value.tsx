import { type RowData } from '@/hooks/use-init-rows'
import { type GridApi } from 'ag-grid-community'

const MAX_RECURSION_DEPTH = 10

export function processValue(
  rawValue: string | null | undefined,
  gridApi: GridApi<RowData>,
  depth = 0
): string {
  if (depth > MAX_RECURSION_DEPTH) {
    return '#RECURSION_ERROR#'
  }

  if (!rawValue) return ''
  if (!rawValue.startsWith('=')) return rawValue

  let expression = rawValue.slice(1)

  const cellReferences = expression.match(/[A-Z]+\d+/g)

  if (cellReferences) {
    for (const ref of cellReferences) {
      const [col, row] = ref.match(/[A-Z]+|\d+/g)!
      const rowIndex = parseInt(row) - 1
      const colId = gridApi.getColumn(col)?.getColId() as string

      const rowNode = gridApi.getDisplayedRowAtIndex(rowIndex)
      if (!rowNode) return '#REF_ERROR#'

      const referencedRawValue = gridApi.getCellValue({
        rowNode,
        colKey: colId,
      })
      const processedValue = processValue(
        referencedRawValue,
        gridApi,
        depth + 1
      )

      expression = expression.replace(ref, processedValue)
    }
  }

  try {
    const sanitizedExpression = expression.replace(/[^-+*/().\d\s]/g, '')

    if (sanitizedExpression.trim() === '') {
      return expression
    }

    const result = Function(
      '"use strict";return (' + sanitizedExpression + ')'
    )()
    return `${result}`
  } catch (error) {
    console.error(error)
    return expression
  }
}
