import { useInitColumns } from '@/hooks/use-init-columns'
import { useInitRows } from '@/hooks/use-init-rows'
import { themeAlpine } from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import React, { useRef } from 'react'

const myTheme = themeAlpine.withParams({ accentColor: 'red' })

export const Spreadsheet: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null)
  const columns = useInitColumns()
  const rows = useInitRows(columns)

  return (
    <div className='w-full h-screen ag-theme-alpine'>
      <AgGridReact
        ref={gridRef}
        theme={myTheme}
        rowData={rows}
        rowNumbers={true}
        columnDefs={columns}
        defaultColDef={{
          flex: 1,
          minWidth: 30,
          resizable: true,
        }}
      />
    </div>
  )
}
