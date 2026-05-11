import { useCallback, useEffect, useRef, useState } from 'react'
import { createObjectUrl, revokeObjectUrl } from '../lib/audio'
import { clampPlaybackRate, DEFAULT_PLAYBACK_RATE } from '../lib/tracks'

type UseAudioLoopCounterOptions = {
  onLoopComplete: () => void
  playbackRate?: number
}

export function useAudioLoopCounter({
  onLoopComplete,
  playbackRate = DEFAULT_PLAYBACK_RATE,
}: UseAudioLoopCounterOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const isPlayingRef = useRef(false)
  const lastTimeRef = useRef(0)
  const lastLoopAtRef = useRef(0)
  const onLoopCompleteRef = useRef(onLoopComplete)

  onLoopCompleteRef.current = onLoopComplete

  const [trackName, setTrackName] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasTrack, setHasTrack] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio()
      audio.loop = false
      audio.preload = 'auto'
      audioRef.current = audio
    }

    return audioRef.current
  }, [])

  const setSourceFromBlob = useCallback(
    (blob: Blob, fileName: string) => {
      const audio = ensureAudio()
      const wasPlaying = isPlayingRef.current

      if (wasPlaying) {
        audio.pause()
        isPlayingRef.current = false
        setIsPlaying(false)
      }

      revokeObjectUrl(objectUrlRef.current)
      const nextUrl = createObjectUrl(blob)
      objectUrlRef.current = nextUrl
      audio.src = nextUrl
      audio.currentTime = 0
      lastTimeRef.current = 0
      setTrackName(fileName)
      setHasTrack(true)
      setError(null)
    },
    [ensureAudio],
  )

  const play = useCallback(async () => {
    const audio = ensureAudio()
    if (!audio.src) {
      setError('Select an MP3 track before playing.')
      return
    }

    try {
      await audio.play()
      isPlayingRef.current = true
      setIsPlaying(true)
      setError(null)
    } catch {
      isPlayingRef.current = false
      setIsPlaying(false)
      setError('Playback was blocked. Tap play to start audio.')
    }
  }, [ensureAudio])

  const pause = useCallback(() => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    audio.pause()
    isPlayingRef.current = false
    setIsPlaying(false)
  }, [])

  const stop = useCallback(() => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    audio.pause()
    audio.currentTime = 0
    lastTimeRef.current = 0
    isPlayingRef.current = false
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    const audio = ensureAudio()
    audio.playbackRate = clampPlaybackRate(playbackRate)
  }, [ensureAudio, playbackRate])

  useEffect(() => {
    const audio = ensureAudio()

    const registerLoop = () => {
      const now = performance.now()
      if (now - lastLoopAtRef.current < 500) {
        return
      }

      lastLoopAtRef.current = now
      onLoopCompleteRef.current()
    }

    const handleEnded = () => {
      if (!isPlayingRef.current) {
        return
      }

      registerLoop()
      void audio.play().catch(() => {
        isPlayingRef.current = false
        setIsPlaying(false)
        setError('Playback stopped. Press play to continue looping.')
      })
    }

    const handleTimeUpdate = () => {
      if (!isPlayingRef.current) {
        lastTimeRef.current = audio.currentTime
        return
      }

      const previous = lastTimeRef.current
      const current = audio.currentTime
      if (previous > 1 && current + 0.75 < previous) {
        registerLoop()
      }

      lastTimeRef.current = current
    }

    const handlePause = () => {
      if (audio.ended) {
        return
      }

      isPlayingRef.current = false
      setIsPlaying(false)
    }

    const handlePlay = () => {
      isPlayingRef.current = true
      setIsPlaying(true)
    }

    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('play', handlePlay)

    return () => {
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('play', handlePlay)
      audio.pause()
      revokeObjectUrl(objectUrlRef.current)
      objectUrlRef.current = null
      audioRef.current = null
    }
  }, [ensureAudio])

  return {
    trackName,
    isPlaying,
    hasTrack,
    error,
    setSourceFromBlob,
    play,
    pause,
    stop,
    setError,
  }
}
