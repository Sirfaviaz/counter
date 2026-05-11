export const DEFAULT_PLAYBACK_RATE = 1
export const MIN_PLAYBACK_RATE = 0.5
export const MAX_PLAYBACK_RATE = 2
export const PLAYBACK_RATE_STEP = 0.1

export function createTrackKey(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`
}

export function createTrackKeyFromParts(
  fileName: string,
  fileSize: number,
  fileLastModified: number,
): string {
  return `${fileName}|${fileSize}|${fileLastModified}`
}

export function clampPlaybackRate(rate: number): number {
  const rounded = Math.round(rate * 10) / 10
  return Math.min(MAX_PLAYBACK_RATE, Math.max(MIN_PLAYBACK_RATE, rounded))
}

export function formatPlaybackRate(rate: number): string {
  return `${clampPlaybackRate(rate).toFixed(1)}x`
}
