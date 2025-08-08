const generateIdPart = () => Math.random().toString(36).substring(2, 10)

export const generateId = () => {
  return `${generateIdPart()}-${generateIdPart()}`
}
