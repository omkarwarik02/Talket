import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import WaveSurfer from 'wavesurfer.js'
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js'

export type RecorderStatus =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'paused'
  | 'stopping'
  | 'recorded'

export interface Recording {
  blob: Blob
  url: string
  extension: string
}

const extensionFor = (mimeType: string) => {
  if (mimeType.includes('mp4')) return 'm4a'
  if (mimeType.includes('ogg')) return 'ogg'
  if (mimeType.includes('wav')) return 'wav'
  return 'webm'
}

// The record plugin rethrows getUserMedia failures as a plain Error, so the
// cause has to be worked out from the browser's permission and device state.
async function describeMicError(): Promise<string> {
  if (!navigator.mediaDevices) {
    return 'Recording needs a secure page. Open this site over HTTPS or on localhost.'
  }
  try {
    const { state } = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    })
    if (state === 'denied') {
      return 'Microphone access is blocked. Allow it in your browser’s site settings, then try again.'
    }
  } catch {
    // Some browsers can't query the microphone permission.
  }
  try {
    const devices = await RecordPlugin.getAvailableAudioDevices()
    if (devices.length === 0) {
      return 'No microphone found. Connect one, then try again.'
    }
  } catch {
    // Fall through to the general message.
  }
  return 'The microphone didn’t start. Allow access when asked, and check that no other app is using it.'
}

export function useRecorder(containerRef: RefObject<HTMLElement | null>) {
  const wavesurferRef = useRef<WaveSurfer | null>(null)
  const recordRef = useRef<RecordPlugin | null>(null)
  const urlRef = useRef<string | null>(null)

  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [seconds, setSeconds] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recording, setRecording] = useState<Recording | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([])
  const [microphoneId, setMicrophoneId] = useState('')

  // Browsers hide device ids and names until microphone access is granted.
  const refreshMicrophones = useCallback(async () => {
    const devices = await navigator.mediaDevices.enumerateDevices()
    setMicrophones(
      devices.filter((d) => d.kind === 'audioinput' && d.deviceId && d.label),
    )
  }, [])

  useEffect(() => {
    const media = navigator.mediaDevices
    if (!media) return
    const refresh = () => {
      refreshMicrophones().catch(() => setMicrophones([]))
    }
    refresh()
    media.addEventListener('devicechange', refresh)
    return () => media.removeEventListener('devicechange', refresh)
  }, [refreshMicrophones])

  const releaseUrl = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = null
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Destroying the plugin mid-recording still delivers a final blob.
    let disposed = false
    const styles = getComputedStyle(container)

    const wavesurfer = WaveSurfer.create({
      container,
      // Chrome writes a wrong duration into WebM files that were paused while
      // recording. Playing the decoded audio keeps length and seeking correct.
      backend: 'WebAudio',
      height: 112,
      waveColor: styles.getPropertyValue('--wave').trim(),
      progressColor: styles.getPropertyValue('--wave-played').trim(),
      cursorColor: styles.getPropertyValue('--ink').trim(),
      cursorWidth: 2,
      barWidth: 3,
      barGap: 3,
      barRadius: 3,
      barMinHeight: 3,
      normalize: true,
      dragToSeek: true,
    })
    const record = wavesurfer.registerPlugin(
      RecordPlugin.create({
        scrollingWaveform: true,
        scrollingWaveformWindow: 6,
        renderRecordedAudio: false,
      }),
    )

    record.on('record-start', () => setStatus('recording'))
    record.on('record-pause', () => setStatus('paused'))
    record.on('record-resume', () => setStatus('recording'))
    record.on('record-progress', (ms) => setSeconds(Math.floor(ms / 1000)))
    record.on('record-ended-externally', () =>
      setError('The microphone disconnected. Everything up to that point was kept.'),
    )
    record.on('record-end', async (blob) => {
      if (disposed) return
      releaseUrl()
      const url = URL.createObjectURL(blob)
      urlRef.current = url
      setRecording({ blob, url, extension: extensionFor(blob.type) })
      try {
        await wavesurfer.loadBlob(blob)
        if (disposed) return
        setDuration(wavesurfer.getDuration())
      } catch {
        if (disposed) return
        setError('Playback isn’t available for this recording, but you can still download it.')
      }
      setSeconds(0)
      setStatus('recorded')
    })

    wavesurfer.on('play', () => setIsPlaying(true))
    wavesurfer.on('pause', () => setIsPlaying(false))
    wavesurfer.on('finish', () => setIsPlaying(false))
    wavesurfer.on('timeupdate', (time) => {
      if (!record.isActive()) setSeconds(Math.floor(time))
    })

    wavesurferRef.current = wavesurfer
    recordRef.current = record

    return () => {
      disposed = true
      wavesurfer.destroy()
      wavesurferRef.current = null
      recordRef.current = null
      releaseUrl()
    }
  }, [containerRef, releaseUrl])

  const start = useCallback(async () => {
    const record = recordRef.current
    if (!record) return
    setError(null)
    setSeconds(0)
    setStatus('requesting')
    try {
      const isConnected = microphones.some((m) => m.deviceId === microphoneId)
      const stream = await record.startMic({
        echoCancellation: true,
        noiseSuppression: true,
        ...(isConnected && { deviceId: { exact: microphoneId } }),
      })
      await record.startRecording()
      // Show the microphone actually in use, not just the one asked for.
      setMicrophoneId(stream.getAudioTracks()[0]?.getSettings().deviceId ?? '')
      refreshMicrophones().catch(() => {})
    } catch {
      const message = await describeMicError()
      if (recordRef.current !== record) return
      record.stopMic()
      setError(message)
      setStatus('idle')
    }
  }, [microphones, microphoneId, refreshMicrophones])

  const pause = useCallback(() => recordRef.current?.pauseRecording(), [])
  const resume = useCallback(() => recordRef.current?.resumeRecording(), [])

  const stop = useCallback(() => {
    setStatus('stopping')
    recordRef.current?.stopRecording()
  }, [])

  const togglePlay = useCallback(() => {
    wavesurferRef.current?.playPause().catch(() => {
      setError('Playback didn’t start. You can still download the recording.')
    })
  }, [])

  const reset = useCallback(() => {
    wavesurferRef.current?.pause()
    wavesurferRef.current?.empty()
    releaseUrl()
    setRecording(null)
    setError(null)
    setSeconds(0)
    setDuration(0)
    setStatus('idle')
  }, [releaseUrl])

  return {
    status,
    seconds,
    duration,
    isPlaying,
    recording,
    error,
    microphones,
    microphoneId,
    setMicrophoneId,
    start,
    pause,
    resume,
    stop,
    togglePlay,
    reset,
  }
}
