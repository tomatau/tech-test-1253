import {
  useBroadcastSync,
  type OnEventHandler,
} from '@/hooks/use-broadcast-sync'
import { useInitColumns } from '@/hooks/use-init-columns'
import { useInitRows, type RowData } from '@/hooks/use-init-rows'
import { processValue } from '@/services/process-value'
import {
  themeAlpine,
  type CellValueChangedEvent,
  type ValueFormatterParams,
} from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import React, { useRef } from 'react'

const myTheme = themeAlpine.withParams({ accentColor: 'red' })

export const Spreadsheet: React.FC = () => {
  const gridRef = useRef<AgGridReact<RowData>>(null)
  const columns = useInitColumns()
  const rows = useInitRows(columns)

  const handleBroadcastEvent: OnEventHandler = event => {
    if (!gridRef.current?.api) return
    const { api } = gridRef.current
    let rowData: RowData[] = []
    api.forEachNode(node => {
      if (node.data) {
        rowData.push(node.data)
      }
    })
    api.applyTransaction({
      update: [{ ...rowData[event.rowIndex], [event.colId]: event.rawValue }],
    })
    api.refreshCells({ force: true })
  }

  const { broadcastEvent, broadcastNewSession } =
    useBroadcastSync(handleBroadcastEvent)

  const handleCellValueChanged = (
    cellEvent: CellValueChangedEvent<RowData>
  ) => {
    if (!cellEvent.colDef.field) return

    const { colDef, rowIndex, newValue } = cellEvent

    broadcastEvent(rowIndex!, colDef.field!, newValue || '')
    gridRef.current?.api.refreshCells({ force: true })
  }

  return (
    <div className='w-full h-screen ag-theme-alpine'>
      <AgGridReact<RowData>
        ref={gridRef}
        theme={myTheme}
        rowData={rows}
        columnDefs={columns.map(c => ({
          ...c,
          valueFormatter: (params: ValueFormatterParams<RowData>) => {
            return processValue(params.value, params.api)
          },
          editable: true,
        }))}
        defaultColDef={{
          flex: 1,
          minWidth: 30,
          resizable: true,
        }}
        getRowId={params => String(params.data.index)}
        onCellValueChanged={handleCellValueChanged}
        onGridReady={() => setTimeout(() => broadcastNewSession(), 100)}
      />
    </div>
  )
}
