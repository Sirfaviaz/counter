import { motion, useReducedMotion } from 'framer-motion'
import {
  clampPlaybackRate,
  DEFAULT_PLAYBACK_RATE,
  formatPlaybackRate,
  MAX_PLAYBACK_RATE,
  MIN_PLAYBACK_RATE,
  PLAYBACK_RATE_STEP,
} from '../lib/tracks'

type PlaybackSpeedControlsProps = {
  playbackRate: number
  disabled: boolean
  onChange: (rate: number) => void
}

export function PlaybackSpeedControls({
  playbackRate,
  disabled,
  onChange,
}: PlaybackSpeedControlsProps) {
  const reduceMotion = useReducedMotion()
  const normalizedRate = clampPlaybackRate(playbackRate)
  const canDecrease = normalizedRate > MIN_PLAYBACK_RATE
  const canIncrease = normalizedRate < MAX_PLAYBACK_RATE

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.16, duration: 0.45 }}
      className="glass-panel flex w-full max-w-xl items-center justify-between gap-4 rounded-3xl px-5 py-4"
    >
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { scale: [1, 1.03, 1] }
        }
        transition={{ duration: 0.35 }}
        className="min-w-16 text-center text-lg font-semibold tabular-nums text-[var(--color-ink)]"
        aria-live="polite"
      >
        {formatPlaybackRate(normalizedRate)}
      </motion.div>

      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => onChange(clampPlaybackRate(normalizedRate - PLAYBACK_RATE_STEP))}
          disabled={disabled || !canDecrease}
          className="focus-ring rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-[var(--color-ink)] transition enabled:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Slower
        </motion.button>
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => onChange(DEFAULT_PLAYBACK_RATE)}
          disabled={disabled || normalizedRate === DEFAULT_PLAYBACK_RATE}
          className="focus-ring rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-[var(--color-muted)] transition enabled:hover:bg-white/10 enabled:hover:text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </motion.button>
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => onChange(clampPlaybackRate(normalizedRate + PLAYBACK_RATE_STEP))}
          disabled={disabled || !canIncrease}
          className="focus-ring rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-[var(--color-ink)] transition enabled:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Faster
        </motion.button>
      </div>
    </motion.section>
  )
}
