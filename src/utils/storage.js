import { createDemoData } from '../data/demoData'
import { isValidDate, isValidTime } from './time'
import { createId } from './id'

export const STORAGE_KEY = 'setlist:v1'
export const CORRUPT_BACKUP_KEY = 'setlist:v1:corrupt-backup'
const SCHEMA_VERSION = 1

const asString = (value) => (typeof value === 'string' ? value : '')
const SETTINGS = ['INT', 'EXT']
const DAY_NIGHT = ['DAY', 'NIGHT']

/**
 * Turns untrusted data (localStorage or a share link) into a well-formed state,
 * or returns null if it can't be salvaged. Individual malformed scenes or cast
 * members are dropped; ids are generated if missing.
 */
export function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (!raw.shoot || typeof raw.shoot !== 'object') return null
  if (!Array.isArray(raw.scenes) || !Array.isArray(raw.cast)) return null

  const shoot = {
    productionName: asString(raw.shoot.productionName),
    shootDate: isValidDate(raw.shoot.shootDate) ? raw.shoot.shootDate : '',
    location: asString(raw.shoot.location),
    crewCall: isValidTime(raw.shoot.crewCall) ? raw.shoot.crewCall : '',
    notes: asString(raw.shoot.notes),
  }

  const seenIds = new Set()
  const uniqueId = (id) => {
    const candidate = typeof id === 'string' && id && !seenIds.has(id) ? id : createId()
    seenIds.add(candidate)
    return candidate
  }

  const scenes = raw.scenes
    .filter(
      (scene) =>
        scene &&
        typeof scene.number === 'string' &&
        scene.number.trim() &&
        typeof scene.description === 'string' &&
        isValidTime(scene.time),
    )
    .map((scene) => ({
      id: uniqueId(scene.id),
      number: scene.number.trim(),
      description: scene.description,
      time: scene.time,
      setting: SETTINGS.includes(scene.setting) ? scene.setting : '',
      dayNight: DAY_NIGHT.includes(scene.dayNight) ? scene.dayNight : '',
    }))

  const cast = raw.cast
    .filter(
      (member) =>
        member &&
        typeof member.actor === 'string' &&
        member.actor.trim() &&
        typeof member.character === 'string' &&
        isValidTime(member.callTime),
    )
    .map((member) => ({
      id: uniqueId(member.id),
      actor: member.actor,
      character: member.character,
      callTime: member.callTime,
    }))

  return { shoot, scenes, cast }
}

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null // access can throw (e.g. blocked cookies)
  }
}

/**
 * @returns {{ state, status: 'restored' | 'fresh' | 'recovered' }}
 *  fresh:     nothing stored yet, demo data loaded
 *  recovered: stored data was unreadable; demo data loaded and the old value kept as a backup
 */
export function loadState() {
  const storage = getStorage()
  if (!storage) return { state: createDemoData(), status: 'fresh' }
  let raw = null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return { state: createDemoData(), status: 'fresh' }
  }
  if (raw === null) return { state: createDemoData(), status: 'fresh' }

  try {
    const parsed = JSON.parse(raw)
    const state = sanitizeState(parsed)
    if (state) {
      // Migrate untouched legacy demo data to the current Kerala sample production.
      if (
        state.shoot.productionName === 'The Salt Road' &&
        state.shoot.location === 'Pier 17 Fish Market, 300 Harbor Way, Astoria, OR'
      ) {
        return { state: createDemoData(), status: 'fresh' }
      }
      return { state, status: 'restored' }
    }
  } catch {
    // fall through to recovery
  }
  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw)
  } catch {
    // backup is best-effort
  }
  return { state: createDemoData(), status: 'recovered' }
}

/** @returns {boolean} whether the write succeeded */
export function saveState(state) {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, ...state }))
    return true
  } catch {
    return false
  }
}
