import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

type ClearConfirmDialogProps = {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ClearConfirmDialog({ open, onCancel, onConfirm }: ClearConfirmDialogProps) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-[rgb(4_8_18_/_0.72)] backdrop-blur-sm"
            onClick={onCancel}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-count-title"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-6"
          >
            <h2 id="clear-count-title" className="text-2xl font-semibold text-[var(--color-ink)]">
              Clear count?
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
              This resets the loop counter to zero. Your saved MP3 track stays loaded.
            </p>

            <motion.div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="focus-ring rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="focus-ring rounded-2xl bg-[var(--color-danger)] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Clear
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
