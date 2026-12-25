import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, sendTalk, type TalkResponse } from '../api/client'
import type { Recording } from './useRecorder'

export type TalkStatus = 'idle' | 'sending' | 'success' | 'error'

export interface TalkResult extends Omit<TalkResponse, 'audio'> {
  /** Ready to use as an <audio> src. */
  audioUrl: string
}

export function useTalk() {
  const requestRef = useRef<AbortController | null>(null)

  const [status, setStatus] = useState<TalkStatus>('idle')
  const [result, setResult] = useState<TalkResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  /** Set after the first reply, until the customer starts over. */
  const [callId, setCallId] = useState<string | null>(null)

  useEffect(() => () => requestRef.current?.abort(), [])

  const send = useCallback(async ({ blob, extension }: Recording) => {
    // A new recording replaces any request still in progress.
    requestRef.current?.abort()
    const request = new AbortController()
    requestRef.current = request

    setStatus('sending')
    setResult(null)
    setError(null)

    try {
      const { audio, ...rest } = await sendTalk(blob, extension, callId, request.signal)
      if (request.signal.aborted) return
      setCallId(rest.callId)
      setResult({ ...rest, audioUrl: `data:audio/mpeg;base64,${audio}` })
      setStatus('success')
    } catch (cause) {
      if (request.signal.aborted) return
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Your message couldn’t be sent. Check your connection, then try again.',
      )
      setStatus('error')
    }
  }, [callId])

  /** Gets ready for another message in the same conversation. */
  const nextMessage = useCallback(() => {
    requestRef.current?.abort()
    setStatus('idle')
    setError(null)
  }, [])

  /** Forgets the conversation. */
  const reset = useCallback(() => {
    nextMessage()
    setResult(null)
    setCallId(null)
  }, [nextMessage])

  return { status, result, error, callId, send, nextMessage, reset }
}
