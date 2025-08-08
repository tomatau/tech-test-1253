export interface CellValueEvent {
  type: 'cell-value'
  id: string
  previousId: string | null
  rowIndex: number
  colId: string
  rawValue: string
  timestamp: number
}

export interface NewSessionEvent {
  type: 'new-session'
}

export type Event = CellValueEvent | NewSessionEvent

const eventStore: { events: CellValueEvent[]; eventIds: Set<string> } = {
  eventIds: new Set(),
  events: [],
}

export const getEventStore = () => eventStore

export const addEventToStore = (event: CellValueEvent) => {
  eventStore.eventIds.add(event.id)
  const previousEventIndex = eventStore.events.findIndex(
    e => e.id === event.previousId
  )
  if (previousEventIndex !== -1) {
    // insert new event at correct position
    eventStore.events.splice(previousEventIndex + 1, 0, event)
    // need to handle if there's already an event after
    // perhaps if there's a conflict, just re-sync the client from scratch
  } else {
    // assumes empty store
    eventStore.events.push(event)
  }
}

export const storeHasEvent = (id: CellValueEvent['id']) =>
  eventStore.eventIds.has(id)
