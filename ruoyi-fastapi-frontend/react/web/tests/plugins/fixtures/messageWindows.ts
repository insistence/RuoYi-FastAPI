import { expect } from 'vitest'

export interface BridgeMessage {
  namespace: string
  pluginId: string
  version: number
  sdkVersion?: string
  id?: string
  type: string
  instance: string
  payload: Record<string, unknown>
}

interface MessageEventFixture {
  data: unknown
  source: unknown
  origin: string
}

function createWindow() {
  const listeners = new Set<(event: MessageEventFixture) => void>()
  const mock = {
    listeners,
    messages: [] as BridgeMessage[],
    addEventListener(type: string, listener: (event: MessageEventFixture) => void) {
      if (type === 'message') listeners.add(listener)
    },
    removeEventListener(type: string, listener: (event: MessageEventFixture) => void) {
      if (type === 'message') listeners.delete(listener)
    },
    dispatch(event: MessageEventFixture) {
      for (const listener of [...listeners]) listener(event)
    },
  }
  // The SDK requires a Window and only uses its messaging methods.
  return mock as typeof mock & Window
}

export function createMessageWindows(origin: string) {
  const hostWindow = createWindow()
  const childWindow = createWindow()
  for (const [target, source] of [
    [hostWindow, childWindow],
    [childWindow, hostWindow],
  ]) {
    target.postMessage = (
      message: BridgeMessage,
      targetOrigin?: string | WindowPostMessageOptions
    ) => {
      expect(targetOrigin, 'all messages must name an exact origin').toBe(origin)
      const data = structuredClone(message)
      target.messages.push(data)
      queueMicrotask(() => target.dispatch({ data, source, origin }))
    }
  }
  return { hostWindow, childWindow }
}
