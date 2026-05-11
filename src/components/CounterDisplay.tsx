import { motion, useReducedMotion } from 'framer-motion'

type CounterDisplayProps = {
  count: number
  pulseKey: number
  lastUpdatedAt?: string
}

export function CounterDisplay({ count, pulseKey, lastUpdatedAt }: CounterDisplayProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section className="relative flex flex-col items-center gap-3 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.35em] text-[var(--color-muted)]">
        Count
      </p>

      <motion.div
        key={pulseKey}
        initial={reduceMotion ? false : { scale: 0.96, opacity: 0.82 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        className="relative"
      >
        <motion.p
          aria-live="polite"
          className="text-[clamp(4.5rem,18vw,9rem)] font-semibold leading-none tracking-tight text-[var(--color-ink)] tabular-nums"
          animate={
            reduceMotion
              ? undefined
              : {
                  textShadow: [
                    '0 0 0 rgb(124 92 255 / 0)',
                    '0 0 32px rgb(124 92 255 / 0.45)',
                    '0 0 0 rgb(124 92 255 / 0)',
                  ],
                }
          }
          transition={{ duration: 0.7 }}
        >
          {count}
        </motion.p>
      </motion.div>

      {lastUpdatedAt ? (
        <p className="text-sm text-[var(--color-muted)]">
          Last updated {new Date(lastUpdatedAt).toLocaleString()}
        </p>
      ) : null}
    </section>
  )
}
