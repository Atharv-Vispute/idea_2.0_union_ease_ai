const context = {
  currentIntent: null,
  awaitingResponse: false,
}

export const setContext = (newContext) => {
  Object.assign(context, newContext)
}

export const getContext = () => {
  return context
}

export const clearContext = () => {
  context.currentIntent = null
  context.awaitingResponse = false
}