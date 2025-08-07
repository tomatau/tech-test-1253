import type { ColDef } from 'ag-grid-community'
import { useMemo } from 'react'

export interface RowData {
  [key: string]: unknown
}

export const useInitRows = (columns: ColDef[]): RowData[] => {
  return useMemo(() => {
    return Array.from({ length: 100 }, (_, i) => {
      const row: RowData = columns.reduce(
        (row, col) => ({
          ...row,
          [col.field!]: col.field === 'index' ? `${i + 1}` : '',
        }),
        {} as RowData
      )
      return row
    })
  }, [columns])
}
