import type { ColDef } from 'ag-grid-community'
import { useMemo } from 'react'

interface RowData {
  [key: string]: unknown
}

export const useInitRows = (columns: ColDef[]): RowData[] => {
  return useMemo(() => {
    return Array.from({ length: 100 }, () => {
      const row: RowData = {}
      columns.forEach(col => {
        row[col.field!] = ''
      })
      return row
    })
  }, [columns])
}
