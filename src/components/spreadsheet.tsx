import {
  useBroadcastSync,
  type OnEventHandler,
} from '@/hooks/use-broadcast-sync'
import { useInitColumns } from '@/hooks/use-init-columns'
import { useInitRows, type RowData } from '@/hooks/use-init-rows'
import { processValue } from '@/services/process-value'
import { themeAlpine, type CellValueChangedEvent } from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import React, { useRef } from 'react'

const myTheme = themeAlpine.withParams({ accentColor: 'red' })

export const Spreadsheet: React.FC = () => {
  const gridRef = useRef<AgGridReact>(null)
  const columns = useInitColumns()
  const rows = useInitRows(columns)

  const handleBroadcastEvent: OnEventHandler = event => {
    if (!gridRef.current?.api) return
    const { api } = gridRef.current
    let rowData: RowData[] = []
    api.forEachNode(node => {
      rowData.push(node.data)
    })
    api.applyTransaction({
      update: [{ ...rowData[event.rowIndex], [event.colId]: event.value }],
    })
  }

  const { broadcastEvent, broadcastNewSession } =
    useBroadcastSync(handleBroadcastEvent)

  const handleCellValueChanged = (
    cellEvent: CellValueChangedEvent<typeof rows, string>
  ) => {
    if (!cellEvent.colDef.field) return

    const { api, newValue, colDef, rowIndex } = cellEvent
    const result = processValue(newValue, api)

    api.applyTransaction({
      update: [{ ...cellEvent.data, [`${colDef.field}`]: result }],
    })
    broadcastEvent(rowIndex!, colDef.field!, result)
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
        onGridReady={() => setTimeout(() => broadcastNewSession(), 100)}
      />
    </div>
  )
}
