import { motion, useReducedMotion } from 'framer-motion'

type TransportControlsProps = {
  hasTrack: boolean
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  onClearRequest: () => void
}

export function TransportControls({
  hasTrack,
  isPlaying,
  onPlay,
  onPause,
  onStop,
  onClearRequest,
}: TransportControlsProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.45 }}
      className="flex w-full max-w-xl flex-col gap-4"
    >
      <div className="grid grid-cols-3 gap-3">
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={onStop}
          disabled={!hasTrack}
          className="focus-ring rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-semibold text-[var(--color-ink)] transition enabled:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Stop
        </motion.button>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          animate={
            reduceMotion || !hasTrack || isPlaying
              ? undefined
              : { boxShadow: ['0 0 0 rgb(124 92 255 / 0)', '0 0 28px rgb(124 92 255 / 0.35)', '0 0 0 rgb(124 92 255 / 0)'] }
          }
          transition={{ duration: 2.2, repeat: Infinity }}
          onClick={isPlaying ? onPause : onPlay}
          disabled={!hasTrack}
          className="focus-ring rounded-2xl bg-[linear-gradient(135deg,#7c5cff,#5b7cfa)] px-4 py-4 text-sm font-semibold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </motion.button>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={onClearRequest}
          className="focus-ring rounded-2xl border border-[rgb(255_107_138_/_0.35)] bg-[rgb(255_107_138_/_0.12)] px-4 py-4 text-sm font-semibold text-[var(--color-danger)] transition hover:bg-[rgb(255_107_138_/_0.18)]"
        >
          Clear count
        </motion.button>
      </div>

      <p className="text-center text-sm text-[var(--color-muted)]">
        Playback starts after you press play. Each completed loop adds one to the counter.
      </p>
    </motion.section>
  )
}
