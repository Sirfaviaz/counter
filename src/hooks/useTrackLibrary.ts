import { useCallback, useEffect, useState } from 'react'
import { createTrackKey, DEFAULT_PLAYBACK_RATE } from '../lib/tracks'
import {
  listTrackSummaries,
  loadTrack,
  readActiveTrackId,
  saveTrack,
  updateTrackCount,
  updateTrackPlaybackRate,
  writeActiveTrackId,
  type StoredTrack,
  type TrackSummary,
} from '../lib/storage'

type UseTrackLibraryResult = {
  activeTrackId: string | null
  activeTrack: StoredTrack | null
  savedTracks: TrackSummary[]
  count: number
  lastUpdatedAt?: string
  playbackRate: number
  isHydrating: boolean
  selectFile: (file: File) => Promise<void>
  selectSavedTrack: (trackId: string) => Promise<void>
  incrementCount: () => Promise<void>
  clearCount: () => Promise<void>
  setPlaybackRate: (rate: number) => Promise<void>
}

export function useTrackLibrary(): UseTrackLibraryResult {
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null)
  const [activeTrack, setActiveTrack] = useState<StoredTrack | null>(null)
  const [savedTracks, setSavedTracks] = useState<TrackSummary[]>([])
  const [count, setCount] = useState(0)
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | undefined>()
  const [playbackRate, setPlaybackRateState] = useState(DEFAULT_PLAYBACK_RATE)
  const [isHydrating, setIsHydrating] = useState(true)

  const refreshSummaries = useCallback(async () => {
    const summaries = await listTrackSummaries()
    setSavedTracks(summaries)
    return summaries
  }, [])

  const applyActiveTrack = useCallback((track: StoredTrack) => {
    setActiveTrackId(track.id)
    setActiveTrack(track)
    setCount(track.count)
    setLastUpdatedAt(track.lastUpdatedAt)
    setPlaybackRateState(track.playbackRate)
    writeActiveTrackId(track.id)
  }, [])

  const selectSavedTrack = useCallback(
    async (trackId: string) => {
      const track = await loadTrack(trackId)
      if (!track) {
        return
      }

      applyActiveTrack(track)
      await refreshSummaries()
    },
    [applyActiveTrack, refreshSummaries],
  )

  const selectFile = useCallback(
    async (file: File) => {
      const trackId = createTrackKey(file)
      const existing = await loadTrack(trackId)
      const timestamp = new Date().toISOString()
      const nextTrack: StoredTrack = {
        id: trackId,
        blob: file,
        fileName: file.name,
        fileSize: file.size,
        fileLastModified: file.lastModified,
        mimeType: file.type || 'audio/mpeg',
        savedAt: existing?.savedAt ?? timestamp,
        count: existing?.count ?? 0,
        lastUpdatedAt: existing?.lastUpdatedAt,
        playbackRate: existing?.playbackRate ?? DEFAULT_PLAYBACK_RATE,
      }

      await saveTrack(nextTrack)
      applyActiveTrack(nextTrack)
      await refreshSummaries()
    },
    [applyActiveTrack, refreshSummaries],
  )

  const incrementCount = useCallback(async () => {
    if (!activeTrackId) {
      return
    }

    const timestamp = new Date().toISOString()
    setCount((current) => {
      const next = current + 1
      void updateTrackCount(activeTrackId, next, timestamp)
      setLastUpdatedAt(timestamp)
      setSavedTracks((tracks) =>
        tracks.map((track) =>
          track.id === activeTrackId
            ? { ...track, count: next, lastUpdatedAt: timestamp }
            : track,
        ),
      )
      return next
    })
  }, [activeTrackId])

  const clearCount = useCallback(async () => {
    if (!activeTrackId) {
      return
    }

    const timestamp = new Date().toISOString()
    setCount(0)
    setLastUpdatedAt(timestamp)
    await updateTrackCount(activeTrackId, 0, timestamp)
    await refreshSummaries()
  }, [activeTrackId, refreshSummaries])

  const setPlaybackRate = useCallback(
    async (rate: number) => {
      if (!activeTrackId) {
        return
      }

      setPlaybackRateState(rate)
      await updateTrackPlaybackRate(activeTrackId, rate)
      await refreshSummaries()
    },
    [activeTrackId, refreshSummaries],
  )

  useEffect(() => {
    let cancelled = false

    const hydrate = async () => {
      try {
        const summaries = await listTrackSummaries()
        if (cancelled) {
          return
        }

        setSavedTracks(summaries)
        const savedActiveTrackId = readActiveTrackId()
        const trackId =
          savedActiveTrackId && summaries.some((track) => track.id === savedActiveTrackId)
            ? savedActiveTrackId
            : summaries[0]?.id

        if (!trackId) {
          return
        }

        const track = await loadTrack(trackId)
        if (!cancelled && track) {
          applyActiveTrack(track)
        }
      } finally {
        if (!cancelled) {
          setIsHydrating(false)
        }
      }
    }

    void hydrate()

    return () => {
      cancelled = true
    }
  }, [applyActiveTrack])

  return {
    activeTrackId,
    activeTrack,
    savedTracks,
    count,
    lastUpdatedAt,
    playbackRate,
    isHydrating,
    selectFile,
    selectSavedTrack,
    incrementCount,
    clearCount,
    setPlaybackRate,
  }
}
