import type { ColDef } from 'ag-grid-community'
import { useMemo } from 'react'

export const useInitColumns = (): ColDef[] => {
  const A_CHAR_CODE = 65
  return useMemo(() => {
    const firstColumn = {
      headerName: '',
      field: 'index',
      editable: false,
      minWidth: 50,
      sortable: false,
      cellStyle: {
        backgroundColor: 'var(--ag-header-background-color)',
        borderRightColor: 'var(--ag-row-border)',
        borderRightStyle: 'solid',
        borderRightWidth: '1px',
      },
    }
    return [
      firstColumn,
      ...Array.from({ length: 26 }, (_, i) => ({
        headerName: String.fromCharCode(A_CHAR_CODE + i),
        field: String.fromCharCode(A_CHAR_CODE + i),
        editable: true,
        minWidth: 100,
        sortable: false,
      })),
    ]
  }, [])
}
