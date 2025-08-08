import { useState, useEffect, useRef } from 'react'

export const useValueProcessor = () => {
  const workerRef = useRef<Worker>(null)
  const [processedValues, setProcessedValues] = useState<
    Record<string, string>
  >({})

  useEffect(() => {
    workerRef.current = new Worker(
      new URL('@/workers/process-value.worker.ts', import.meta.url),
      {
        type: 'module',
      }
    )

    workerRef.current.onmessage = (
      event: MessageEvent<Record<string, string>>
    ) => {
      setProcessedValues(event.data)
    }

    return () => workerRef.current?.terminate()
  }, [])

  const processAllValues = (allData: Record<string, string>) => {
    workerRef.current?.postMessage({ allData })
  }

  return { processedValues, processAllValues }
}
