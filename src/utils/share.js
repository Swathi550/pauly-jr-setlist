import { sanitizeState } from './storage'

/*
 * Sharing works without a backend by putting the call sheet inside the URL.
 * The data lives in the hash (#/shared/<payload>), so it is never sent to a
 * server. Anyone who opens the link sees exactly this snapshot.
 * Payload = compact JSON -> UTF-8 -> base64url.
 */

const SHARE_VERSION = 1
export const SHARED_ROUTE_PREFIX = '#/shared/'

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(payload) {
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function encodeShareData({ shoot, scenes, cast }) {
  const compact = {
    v: SHARE_VERSION,
    s: [shoot.productionName, shoot.shootDate, shoot.location, shoot.crewCall, shoot.notes],
    sc: scenes.map((s) => [s.number, s.description, s.time, s.setting, s.dayNight]),
    c: cast.map((m) => [m.actor, m.character, m.callTime]),
  }
  return toBase64Url(JSON.stringify(compact))
}

/** @returns the sanitized state, or null if the payload is malformed */
export function decodeShareData(payload) {
  try {
    const compact = JSON.parse(fromBase64Url(payload))
    if (!compact || compact.v !== SHARE_VERSION) return null
    const [productionName, shootDate, location, crewCall, notes] = compact.s
    return sanitizeState({
      shoot: { productionName, shootDate, location, crewCall, notes },
      scenes: compact.sc.map(([number, description, time, setting, dayNight]) => ({
        number,
        description,
        time,
        setting,
        dayNight,
      })),
      cast: compact.c.map(([actor, character, callTime]) => ({ actor, character, callTime })),
    })
  } catch {
    return null
  }
}

export function buildShareUrl(state, { origin, pathname }) {
  return `${origin}${pathname}${SHARED_ROUTE_PREFIX}${encodeShareData(state)}`
}
