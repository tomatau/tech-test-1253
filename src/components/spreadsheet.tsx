import { useInitColumns } from '@/hooks/use-init-columns'
import { useInitRows } from '@/hooks/use-init-rows'
import { processValue } from '@/services/process-value'
import { themeAlpine, type CellValueChangedEvent } from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import React, { useRef } from 'react'

const myTheme = themeAlpine.withParams({ accentColor: 'red' })

export const Spreadsheet: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null)
  const columns = useInitColumns()
  const rows = useInitRows(columns)

  const handleCellValueChanged = (
    event: CellValueChangedEvent<typeof rows, string>
  ) => {
    if (!event.colDef.field) return

    const { api, newValue, colDef } = event
    const result = newValue ? processValue(newValue, api) : newValue

    api.applyTransaction({
      update: [{ ...event.data, [`${colDef.field}`]: result }],
    })
  }

  return (
    <div className='w-full h-screen ag-theme-alpine'>
      <AgGridReact
        ref={gridRef}
        theme={myTheme}
        rowData={rows}
        columnDefs={columns}
        defaultColDef={{
          flex: 1,
          minWidth: 30,
          resizable: true,
        }}
        getRowId={params => params.data.index}
        onCellValueChanged={handleCellValueChanged}
      />
    </div>
  )
}
