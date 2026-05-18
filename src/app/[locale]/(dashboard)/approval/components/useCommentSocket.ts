// @ts-nocheck
import { useEffect, useRef } from 'react'

/**
 * Fake socket hook (frontend only)
 * Later you can replace FakeSocket with real WebSocket
 */
export function useCommentSocket(onEvent) {
  const socketRef = useRef(null)

  useEffect(() => {
    // ----- FAKE SOCKET -----
    socketRef.current = {
      send(event) {
        // simulate server broadcast delay
        setTimeout(() => {
          if (onEvent) {
            onEvent(event)
          }
        }, 300)
      },
      close() {
        // noop
      }
    }

    console.log('🟢 Comment socket connected (FAKE)')

    return () => {
      socketRef.current?.close()
      console.log('🔴 Comment socket disconnected')
    }
  }, [onEvent])

  /**
   * Emit event to other clients (later to server)
   */
  const emit = (type, payload) => {
    socketRef.current?.send({
      type,
      payload
    })
  }

  return {
    emit
  }
}
