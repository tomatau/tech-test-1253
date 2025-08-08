import {
  addEventToStore,
  getEventStore,
  storeHasEvent,
  type Event,
} from '@/services/event-store'
import { generateId } from '@/utils/generate-id'
import { useEffect, useRef } from 'react'

type OnEventHandler = (event: Event) => void

export const useBroadcastSync = (onEvent: OnEventHandler) => {
  const channelRef = useRef<BroadcastChannel>(null)

  useEffect(() => {
    const channel = new BroadcastChannel('spreadsheet-sync')
    channelRef.current = channel

    const handleMessage = (message: MessageEvent<Event>) => {
      const event = message.data
      if (!storeHasEvent(event.id)) {
        addEventToStore(event)
        onEvent(event)
      }
    }

    channel.addEventListener('message', handleMessage)

    return () => channel.close()
  }, [])

  const broadcastEvent = (rowIndex: number, colId: string, value: string) => {
    const previousId = getEventStore().events.at(-1)?.id ?? null
    const message: Event = {
      rowIndex,
      colId,
      value,
      previousId,
      id: generateId(),
      timestamp: Date.now(),
    }
    addEventToStore(message)
    channelRef.current?.postMessage(message)
  }

  return { broadcastEvent }
}
