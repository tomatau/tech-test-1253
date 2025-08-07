import type { ColDef } from 'ag-grid-community'
import { useMemo } from 'react'

export const useInitColumns = (): ColDef[] => {
  const A_CHAR_CODE = 65
  return useMemo(() => {
    return Array.from({ length: 26 }, (_, i) => ({
      headerName: String.fromCharCode(A_CHAR_CODE + i),
      field: String.fromCharCode(A_CHAR_CODE + i),
      editable: true,
      width: 100,
    }))
  }, [])
}
