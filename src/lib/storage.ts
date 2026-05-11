import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { clampPlaybackRate, createTrackKeyFromParts, DEFAULT_PLAYBACK_RATE } from './tracks'

const DB_NAME = 'track-counter'
const DB_VERSION = 2
const STORE_NAME = 'tracks'
const LEGACY_ACTIVE_TRACK_KEY = 'active'
const ACTIVE_TRACK_ID_KEY = 'track-counter:active-track-id'

export const COUNTER_STORAGE_KEY = 'track-counter:v1'

export type CounterState = {
  count: number
  lastUpdatedAt?: string
}

export type StoredTrack = {
  id: string
  blob: Blob
  fileName: string
  fileSize: number
  fileLastModified: number
  mimeType: string
  savedAt: string
  count: number
  lastUpdatedAt?: string
  playbackRate: number
}

export type TrackSummary = Pick<
  StoredTrack,
  'id' | 'fileName' | 'count' | 'lastUpdatedAt' | 'savedAt' | 'playbackRate'
>

interface TrackCounterDb extends DBSchema {
  tracks: {
    key: string
    value: StoredTrack
  }
}

let dbPromise: Promise<IDBPDatabase<TrackCounterDb>> | null = null

function getDb(): Promise<IDBPDatabase<TrackCounterDb>> {
  if (!dbPromise) {
    dbPromise = openDB<TrackCounterDb>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME)
        }
      },
    })
  }

  return dbPromise
}

type LegacyStoredTrack = {
  blob: Blob
  fileName: string
  mimeType: string
  savedAt: string
}

async function migrateLegacyActiveTrackIfNeeded(): Promise<void> {
  const db = await getDb()
  const legacyTrack = (await db.get(STORE_NAME, LEGACY_ACTIVE_TRACK_KEY)) as LegacyStoredTrack | undefined

  if (!legacyTrack?.blob) {
    if (legacyTrack) {
      await db.delete(STORE_NAME, LEGACY_ACTIVE_TRACK_KEY)
    }
    return
  }

  const legacyCounter = readCounterState()
  const fileSize = legacyTrack.blob.size
  const fileLastModified = Date.parse(legacyTrack.savedAt) || Date.now()
  const id = createTrackKeyFromParts(legacyTrack.fileName, fileSize, fileLastModified)

  await db.put(
    STORE_NAME,
    {
      id,
      blob: legacyTrack.blob,
      fileName: legacyTrack.fileName,
      fileSize,
      fileLastModified,
      mimeType: legacyTrack.mimeType,
      savedAt: legacyTrack.savedAt,
      count: legacyCounter.count,
      lastUpdatedAt: legacyCounter.lastUpdatedAt,
      playbackRate: DEFAULT_PLAYBACK_RATE,
    },
    id,
  )
  await db.delete(STORE_NAME, LEGACY_ACTIVE_TRACK_KEY)
  writeActiveTrackId(id)
}

export function readCounterState(): CounterState {
  try {
    const raw = localStorage.getItem(COUNTER_STORAGE_KEY)
    if (!raw) {
      return { count: 0 }
    }

    const parsed = JSON.parse(raw) as Partial<CounterState>
    const count = Number(parsed.count)
    if (!Number.isFinite(count) || count < 0) {
      return { count: 0 }
    }

    return {
      count: Math.floor(count),
      lastUpdatedAt:
        typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : undefined,
    }
  } catch {
    return { count: 0 }
  }
}

export function writeCounterState(state: CounterState): void {
  localStorage.setItem(
    COUNTER_STORAGE_KEY,
    JSON.stringify({
      count: state.count,
      lastUpdatedAt: state.lastUpdatedAt ?? new Date().toISOString(),
    }),
  )
}

export function readActiveTrackId(): string | null {
  return localStorage.getItem(ACTIVE_TRACK_ID_KEY)
}

export function writeActiveTrackId(trackId: string): void {
  localStorage.setItem(ACTIVE_TRACK_ID_KEY, trackId)
}

export async function listTrackSummaries(): Promise<TrackSummary[]> {
  await migrateLegacyActiveTrackIfNeeded()
  const db = await getDb()
  const tracks = await db.getAll(STORE_NAME)
  return tracks
    .filter((track): track is StoredTrack => Boolean(track?.id && track.fileName))
    .map(({ id, fileName, count, lastUpdatedAt, savedAt, playbackRate }) => ({
      id,
      fileName,
      count,
      lastUpdatedAt,
      savedAt,
      playbackRate: clampPlaybackRate(playbackRate ?? DEFAULT_PLAYBACK_RATE),
    }))
    .sort((left, right) => {
      const leftTime = Date.parse(left.lastUpdatedAt ?? left.savedAt)
      const rightTime = Date.parse(right.lastUpdatedAt ?? right.savedAt)
      return rightTime - leftTime
    })
}

export async function loadTrack(trackId: string): Promise<StoredTrack | null> {
  const db = await getDb()
  const record = await db.get(STORE_NAME, trackId)
  if (!record?.blob) {
    return null
  }

  return {
    ...record,
    playbackRate: clampPlaybackRate(record.playbackRate ?? DEFAULT_PLAYBACK_RATE),
  }
}

export async function saveTrack(track: StoredTrack): Promise<void> {
  const db = await getDb()
  await db.put(STORE_NAME, track, track.id)
}

export async function updateTrackCount(
  trackId: string,
  count: number,
  lastUpdatedAt: string,
): Promise<void> {
  const db = await getDb()
  const record = await db.get(STORE_NAME, trackId)
  if (!record) {
    return
  }

  await db.put(
    STORE_NAME,
    {
      ...record,
      count: Math.max(0, Math.floor(count)),
      lastUpdatedAt,
    },
    trackId,
  )
}

export async function updateTrackPlaybackRate(
  trackId: string,
  playbackRate: number,
): Promise<void> {
  const db = await getDb()
  const record = await db.get(STORE_NAME, trackId)
  if (!record) {
    return
  }

  await db.put(
    STORE_NAME,
    {
      ...record,
      playbackRate: clampPlaybackRate(playbackRate),
      lastUpdatedAt: new Date().toISOString(),
    },
    trackId,
  )
}
