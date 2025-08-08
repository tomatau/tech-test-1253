import {
  addEventToStore,
  getEventStore,
  storeHasEvent,
  type CellValueEvent,
  type Event,
} from '@/services/event-store'
import { generateId } from '@/utils/generate-id'
import { useEffect, useRef } from 'react'

export type OnEventHandler = (event: CellValueEvent) => void

export const useBroadcastSync = (onEvent: OnEventHandler) => {
  const channelRef = useRef<BroadcastChannel>(null)

  useEffect(() => {
    const channel = new BroadcastChannel('spreadsheet-sync')
    channelRef.current = channel

    const handleMessage = (message: MessageEvent<Event>) => {
      if (message.data.type === 'new-session') {
        const history = getEventStore().events

        history.forEach(event => {
          channelRef.current?.postMessage(event)
        })
      } else {
        const event = message.data as CellValueEvent

        if (!storeHasEvent(event.id)) {
          addEventToStore(event)
          onEvent(event)
        }
      }
    }

    channel.addEventListener('message', handleMessage)

    return () => channel.close()
  }, [])

  const broadcastEvent = (rowIndex: number, colId: string, rawValue: string) => {
    const previousId = getEventStore().events.at(-1)?.id ?? null
    const message: CellValueEvent = {
      type: 'cell-value',
      rowIndex,
      colId,
      rawValue,
      previousId,
      id: generateId(),
      timestamp: Date.now(),
    }
    addEventToStore(message)
    channelRef.current?.postMessage(message)
  }

  const broadcastNewSession = () => {
    channelRef.current?.postMessage({ type: 'new-session' })
  }

  return { broadcastEvent, broadcastNewSession }
}
