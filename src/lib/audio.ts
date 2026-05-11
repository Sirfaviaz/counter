export function createObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob)
}

export function revokeObjectUrl(url: string | null | undefined): void {
  if (url) {
    URL.revokeObjectURL(url)
  }
}

export function isMp3File(file: File): boolean {
  const mime = file.type.toLowerCase()
  if (mime === 'audio/mpeg' || mime === 'audio/mp3') {
    return true
  }

  return file.name.toLowerCase().endsWith('.mp3')
}

export const LARGE_FILE_WARNING_BYTES = 50 * 1024 * 1024
