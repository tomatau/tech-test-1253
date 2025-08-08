import {
  useBroadcastSync,
  type OnEventHandler,
} from '@/hooks/use-broadcast-sync'
import { useInitColumns } from '@/hooks/use-init-columns'
import { useInitRows, type RowData } from '@/hooks/use-init-rows'
import { useValueProcessor } from '@/hooks/use-value-processor'
import {
  themeAlpine,
  type CellValueChangedEvent,
  type ValueFormatterParams,
} from 'ag-grid-community'
import { AgGridReact } from 'ag-grid-react'
import React, { useCallback, useRef } from 'react'

const myTheme = themeAlpine.withParams({ accentColor: 'blue' })

export const Spreadsheet: React.FC = () => {
  const gridRef = useRef<AgGridReact<RowData>>(null)
  const columns = useInitColumns()
  const rows = useInitRows(columns)
  const { processedValues, processAllValues } = useValueProcessor()

  const refreshAndProcessValues = useCallback(() => {
    if (!gridRef.current?.api) return
    const allData: Record<string, string> = {}
    gridRef.current.api.forEachNode(node => {
      if (node.data) {
        const rowId = node.data.index
        columns.forEach(col => {
          const cellId = `${col.field}${rowId}`
          allData[cellId] =
            node.data![col.field!] == null ? '' : String(node.data![col.field!])
        })
      }
    })
    processAllValues(allData)
    gridRef.current.api.refreshCells({ force: true })
  }, [columns, processAllValues])

  const handleBroadcastEvent: OnEventHandler = event => {
    if (!gridRef.current?.api) return
    const { api } = gridRef.current
    const rowData: RowData[] = []
    api.forEachNode(node => {
      if (node.data) {
        rowData.push(node.data)
      }
    })
    api.applyTransaction({
      update: [{ ...rowData[event.rowIndex], [event.colId]: event.rawValue }],
    })
    refreshAndProcessValues()
  }

  const { broadcastEvent, broadcastNewSession } =
    useBroadcastSync(handleBroadcastEvent)

  const handleCellValueChanged = (
    cellEvent: CellValueChangedEvent<RowData>
  ) => {
    if (!cellEvent.colDef.field) return

    const { colDef, rowIndex, newValue } = cellEvent

    broadcastEvent(rowIndex!, colDef.field!, newValue || '')
    refreshAndProcessValues()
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
            if (!params.data) return ''
            const cellId = `${params.colDef.field}${params.data.index}`
            return processedValues[cellId] || params.value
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
        onGridReady={() => {
          setTimeout(() => {
            broadcastNewSession()
            refreshAndProcessValues()
          }, 100)
        }}
        rowClassRules={{
          'negative-value': params => {
            if (!params.data) return false
            return Object.keys(params.data).some(key => {
              const cellId = `${key}${params.data!.index}`
              const value = processedValues[cellId]
              return !isNaN(Number(value)) && Number(value) < 0
            })
          },
        }}
      />
    </div>
  )
}
