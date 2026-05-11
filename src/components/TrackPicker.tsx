import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { isMp3File, LARGE_FILE_WARNING_BYTES } from '../lib/audio'
import type { TrackSummary } from '../lib/storage'

type TrackPickerProps = {
  trackName: string | null
  isPlaying: boolean
  isHydrating: boolean
  activeTrackId: string | null
  savedTracks: TrackSummary[]
  onSelectFile: (file: File) => Promise<void>
  onSelectSavedTrack: (trackId: string) => Promise<void>
}

export function TrackPicker({
  trackName,
  isPlaying,
  isHydrating,
  activeTrackId,
  savedTracks,
  onSelectFile,
  onSelectSavedTrack,
}: TrackPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const reduceMotion = useReducedMotion()
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const hasTrack = Boolean(trackName)
  const otherTracks = savedTracks.filter((track) => track.id !== activeTrackId)

  const processFile = async (file: File | undefined) => {
    if (!file) {
      return
    }

    if (!isMp3File(file)) {
      setError('Choose an MP3 file to continue.')
      setWarning(null)
      return
    }

    setError(null)
    setWarning(
      file.size > LARGE_FILE_WARNING_BYTES
        ? 'Large files can take longer to save in the browser.'
        : null,
    )

    try {
      await onSelectFile(file)
    } catch {
      setError('Could not save this track in the browser. You can still try again.')
    }
  }

  const onInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    await processFile(file)
    event.target.value = ''
  }

  const onDrop = async (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragging(false)
    await processFile(event.dataTransfer.files?.[0])
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12, duration: 0.45 }}
      className="glass-panel w-full max-w-xl rounded-3xl p-6"
    >
      <motion.div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-muted)]">
            Track
          </p>
          <p className="mt-1 text-lg font-medium text-[var(--color-ink)]">
            {trackName ?? 'No track selected'}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
            isPlaying
              ? 'bg-[rgb(45_212_191_/_0.18)] text-[var(--color-accent-soft)]'
              : 'bg-white/10 text-[var(--color-muted)]'
          }`}
        >
          {isHydrating ? 'Loading' : isPlaying ? 'Playing' : 'Paused'}
        </span>
      </motion.div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`focus-ring group flex min-h-36 w-full flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition ${
          isDragging
            ? 'border-[var(--color-accent-soft)] bg-white/10'
            : 'border-white/20 bg-white/5 hover:border-white/35 hover:bg-white/8'
        }`}
      >
        <motion.span
          animate={
            reduceMotion || !trackName
              ? undefined
              : { scale: isPlaying ? [1, 1.08, 1] : 1 }
          }
          transition={{ duration: 1.4, repeat: isPlaying ? Infinity : 0 }}
          className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,rgb(124_92_255_/_0.35),rgb(45_212_191_/_0.25))]"
        >
          <span className="text-2xl">♪</span>
        </motion.span>
        <span className="text-lg font-medium text-[var(--color-ink)]">
          {hasTrack ? 'Start another' : 'Select track'}
        </span>
        <span className="mt-2 max-w-sm text-sm text-[var(--color-muted)]">
          {hasTrack
            ? 'Pick a different MP3. Each track keeps its own count in this browser.'
            : 'Drag and drop an MP3 here, or click to browse.'}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,.mp3"
        className="hidden"
        onChange={onInputChange}
      />

      {otherTracks.length > 0 ? (
        <div className="mt-5">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-muted)]">
            Saved tracks
          </p>
          <ul className="mt-3 space-y-2">
            {otherTracks.map((track) => (
              <li key={track.id}>
                <button
                  type="button"
                  onClick={() => void onSelectSavedTrack(track.id)}
                  className="focus-ring flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-white/20 hover:bg-white/10"
                >
                  <span className="truncate pr-4 text-sm font-medium text-[var(--color-ink)]">
                    {track.fileName}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-[var(--color-muted)]">
                    Count {track.count}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-[var(--color-danger)]">{error}</p> : null}
      {warning ? <p className="mt-3 text-sm text-[var(--color-accent-soft)]">{warning}</p> : null}
    </motion.section>
  )
}
