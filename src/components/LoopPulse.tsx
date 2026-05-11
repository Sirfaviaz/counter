import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

type LoopPulseProps = {
  pulseKey: number
}

export function LoopPulse({ pulseKey }: LoopPulseProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return null
  }

  return (
    <AnimatePresence>
      <motion.div
        key={pulseKey}
        className="pointer-events-none fixed inset-0 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.35, 0] }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(124_92_255_/_0.22),transparent_55%)]" />
      </motion.div>
    </AnimatePresence>
  )
}
