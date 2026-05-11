import { useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ClearConfirmDialog } from './components/ClearConfirmDialog'
import { CounterDisplay } from './components/CounterDisplay'
import { LoopPulse } from './components/LoopPulse'
import { PlaybackSpeedControls } from './components/PlaybackSpeedControls'
import { TrackPicker } from './components/TrackPicker'
import { TransportControls } from './components/TransportControls'
import { useAudioLoopCounter } from './hooks/useAudioLoopCounter'
import { useTrackLibrary } from './hooks/useTrackLibrary'

function App() {
  const reduceMotion = useReducedMotion()
  const {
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
  } = useTrackLibrary()
  const [pulseKey, setPulseKey] = useState(0)
  const [clearOpen, setClearOpen] = useState(false)

  const handleLoopComplete = useCallback(() => {
    void incrementCount()
    setPulseKey((current) => current + 1)
  }, [incrementCount])

  const {
    trackName,
    isPlaying,
    hasTrack,
    error,
    setSourceFromBlob,
    play,
    pause,
    stop,
  } = useAudioLoopCounter({
    onLoopComplete: handleLoopComplete,
    playbackRate,
  })

  useEffect(() => {
    if (!activeTrack) {
      return
    }

    setSourceFromBlob(activeTrack.blob, activeTrack.fileName)
  }, [activeTrack, setSourceFromBlob])

  const handleSelectFile = useCallback(
    async (file: File) => {
      stop()
      await selectFile(file)
    },
    [selectFile, stop],
  )

  const handleSelectSavedTrack = useCallback(
    async (trackId: string) => {
      stop()
      await selectSavedTrack(trackId)
    },
    [selectSavedTrack, stop],
  )

  const handleConfirmClear = useCallback(() => {
    void clearCount()
    setPulseKey((current) => current + 1)
    setClearOpen(false)
  }, [clearCount])

  const handlePlaybackRateChange = useCallback(
    (rate: number) => {
      void setPlaybackRate(rate)
    },
    [setPlaybackRate],
  )

  return (
    <motion.div
      className="relative min-h-screen overflow-hidden"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
    >
      <div className="aurora-bg" aria-hidden="true" />
      <LoopPulse pulseKey={pulseKey} />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-center gap-8 px-4 py-10">
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <p className="text-sm font-medium uppercase tracking-[0.42em] text-[var(--color-accent-soft)]">
            Track Counter
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">
            Loop, count, and continue later
          </h1>
        </motion.header>

        <CounterDisplay count={count} pulseKey={pulseKey} lastUpdatedAt={lastUpdatedAt} />

        <TrackPicker
          trackName={trackName}
          isPlaying={isPlaying}
          isHydrating={isHydrating}
          activeTrackId={activeTrackId}
          savedTracks={savedTracks}
          onSelectFile={handleSelectFile}
          onSelectSavedTrack={handleSelectSavedTrack}
        />

        <PlaybackSpeedControls
          playbackRate={playbackRate}
          disabled={!hasTrack}
          onChange={handlePlaybackRateChange}
        />

        {error ? (
          <p className="max-w-xl text-center text-sm text-[var(--color-danger)]">{error}</p>
        ) : null}

        <TransportControls
          hasTrack={hasTrack}
          isPlaying={isPlaying}
          onPlay={() => void play()}
          onPause={pause}
          onStop={stop}
          onClearRequest={() => setClearOpen(true)}
        />
      </main>

      <ClearConfirmDialog
        open={clearOpen}
        onCancel={() => setClearOpen(false)}
        onConfirm={handleConfirmClear}
      />
    </motion.div>
  )
}

export default App
