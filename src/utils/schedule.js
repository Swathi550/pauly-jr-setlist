import { timeToMinutes, toDateInputValue, nowAsTime } from './time'

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

/** Returns a new array of scenes ordered by scheduled time, then scene number ("2" < "10" < "10A"). */
export function sortScenes(scenes) {
  return [...scenes].sort(
    (a, b) =>
      timeToMinutes(a.time) - timeToMinutes(b.time) || collator.compare(a.number, b.number),
  )
}

/** Returns a new array of cast members ordered by call time, then actor name. */
export function sortCast(cast) {
  return [...cast].sort(
    (a, b) =>
      timeToMinutes(a.callTime) - timeToMinutes(b.callTime) || collator.compare(a.actor, b.actor),
  )
}

/**
 * Works out which scene to highlight on the overview.
 *  - shoot date is today: the next scene that hasn't started ('next'), or 'wrapped'
 *  - shoot date is in the future: the first scene of the day ('first')
 *  - shoot date has passed: 'wrapped'
 *  - no scenes: null
 */
export function getUpcomingScene(scenes, shootDate, now = new Date()) {
  const ordered = sortScenes(scenes)
  if (ordered.length === 0) return null
  const today = toDateInputValue(now)
  if (!shootDate || shootDate > today) return { kind: 'first', scene: ordered[0] }
  if (shootDate < today) return { kind: 'wrapped', scene: null }
  const current = timeToMinutes(nowAsTime(now))
  const upcoming = ordered.find((scene) => timeToMinutes(scene.time) >= current)
  return upcoming ? { kind: 'next', scene: upcoming } : { kind: 'wrapped', scene: null }
}

export function describeSetting(scene) {
  return [scene.setting, scene.dayNight].filter(Boolean).join(' / ')
}
