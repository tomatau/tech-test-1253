const MAX_RECURSION_DEPTH = 10

self.onmessage = (event: MessageEvent<{ allData: Record<string, string> }>) => {
  const { allData } = event.data
  const processedValues: Record<string, string> = {}
  const processingState: Record<string, 'processing' | 'done'> = {}

  for (const cellId in allData) {
    processedValues[cellId] = processValue(
      allData[cellId],
      allData,
      {},
      processingState
    )
  }

  self.postMessage(processedValues)
}

function processValue(
  rawValue: string | null | undefined,
  allData: Record<string, string>,
  visited: Record<string, boolean>,
  processingState: Record<string, 'processing' | 'done'>,
  depth = 0
): string {
  if (depth > MAX_RECURSION_DEPTH) {
    return '#RECURSION_ERROR#'
  }

  if (!rawValue || !rawValue.startsWith('=')) {
    return rawValue || ''
  }

  const expression = rawValue.slice(1)

  const cellReferences = expression.match(/[A-Z]+\d+/g) || []

  let processedExpression = expression

  for (const ref of cellReferences) {
    if (visited[ref]) {
      return '#CIRCULAR_REFERENCE#'
    }

    let referencedValue = allData[ref]
    if (processingState[ref] !== 'done') {
      referencedValue = processValue(
        referencedValue,
        allData,
        { ...visited, [ref]: true },
        processingState,
        depth + 1
      )
    }

    processedExpression = processedExpression.replace(ref, referencedValue)
  }

  try {
    const sanitizedExpression = processedExpression.replace(
      /[^-+*/().\d\s]/g,
      ''
    )

    if (sanitizedExpression.trim() === '') {
      return expression
    }

    const result = Function(
      '"use strict";return (' + sanitizedExpression + ')'
    )()
    return String(result)
  } catch (error) {
    console.error(error)
    return '#ERROR#'
  }
}
