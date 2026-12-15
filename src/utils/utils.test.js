import { describe, expect, it } from 'vitest'
import { formatDate, formatTime, isValidDate, isValidTime, timeToMinutes } from './time'
import { getUpcomingScene, sortCast, sortScenes } from './schedule'
import { hasErrors, validateCastMember, validateScene, validateShoot } from './validation'
import { decodeShareData, encodeShareData } from './share'
import { CORRUPT_BACKUP_KEY, STORAGE_KEY, loadState, sanitizeState, saveState } from './storage'
import { parseSceneList } from './sceneParser'
import { createDemoData } from '../data/demoData'

describe('time helpers', () => {
  it('formats 24h strings as 12h times', () => {
    expect(formatTime('00:05')).toBe('12:05 AM')
    expect(formatTime('06:30')).toBe('6:30 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
    expect(formatTime('19:45')).toBe('7:45 PM')
    expect(formatTime('')).toBe('—')
  })
  it('validates times and dates', () => {
    expect(isValidTime('23:59')).toBe(true)
    expect(isValidTime('24:00')).toBe(false)
    expect(isValidDate('2026-02-30')).toBe(false)
    expect(isValidDate('2026-03-14')).toBe(true)
  })
  it('formats a date without shifting the day for timezones', () => {
    expect(formatDate('2026-03-14')).toBe('Saturday, March 14, 2026')
  })
  it('converts times to minutes', () => {
    expect(timeToMinutes('01:30')).toBe(90)
  })
})

describe('chronological sorting', () => {
  it('sorts scenes by time, then by natural scene number', () => {
    const scenes = [
      { id: 'a', number: '10', time: '09:00' },
      { id: 'b', number: '2', time: '09:00' },
      { id: 'c', number: '7', time: '07:15' },
      { id: 'd', number: '10A', time: '09:00' },
    ]
    expect(sortScenes(scenes).map((s) => s.id)).toEqual(['c', 'b', 'a', 'd'])
  })
  it('does not mutate the input array', () => {
    const scenes = [{ id: 'a', number: '1', time: '10:00' }, { id: 'b', number: '2', time: '08:00' }]
    sortScenes(scenes)
    expect(scenes[0].id).toBe('a')
  })
  it('sorts cast by call time, then actor name', () => {
    const cast = [
      { id: '1', actor: 'Zed', callTime: '08:00' },
      { id: '2', actor: 'Amy', callTime: '08:00' },
      { id: '3', actor: 'Bo', callTime: '05:30' },
    ]
    expect(sortCast(cast).map((m) => m.id)).toEqual(['3', '2', '1'])
  })
  it('sorts the demo data into chronological order', () => {
    const { scenes, cast } = createDemoData()
    expect(sortScenes(scenes).map((s) => s.time)).toEqual(['06:30', '08:15', '11:00', '15:30', '17:45', '19:00'])
    expect(sortCast(cast).map((m) => m.callTime)).toEqual(['05:45', '06:30', '07:30', '10:00'])
  })
})

describe('upcoming scene', () => {
  const scenes = [
    { id: 'a', number: '1', time: '08:00' },
    { id: 'b', number: '2', time: '14:00' },
  ]
  it('returns the next scene on the shoot day', () => {
    const now = new Date(2026, 2, 14, 10, 0)
    expect(getUpcomingScene(scenes, '2026-03-14', now)).toMatchObject({ kind: 'next', scene: { id: 'b' } })
  })
  it('returns the first scene for a future date', () => {
    const now = new Date(2026, 2, 1, 10, 0)
    expect(getUpcomingScene(scenes, '2026-03-14', now)).toMatchObject({ kind: 'first', scene: { id: 'a' } })
  })
  it('reports wrapped once the day is over or has passed', () => {
    expect(getUpcomingScene(scenes, '2026-03-14', new Date(2026, 2, 14, 20, 0)).kind).toBe('wrapped')
    expect(getUpcomingScene(scenes, '2026-03-14', new Date(2026, 2, 20, 9, 0)).kind).toBe('wrapped')
  })
  it('returns null with no scenes', () => {
    expect(getUpcomingScene([], '2026-03-14')).toBeNull()
  })
})

describe('validation', () => {
  it('requires scene number, description and time', () => {
    const errors = validateScene({ number: ' ', description: '', time: '' })
    expect(Object.keys(errors).sort()).toEqual(['description', 'number', 'time'])
  })
  it('rejects a duplicate scene number but allows keeping your own', () => {
    const existing = [{ id: 'x', number: '5' }]
    expect(validateScene({ number: '5', description: 'd', time: '08:00' }, existing).number).toMatch(/already exists/)
    expect(hasErrors(validateScene({ number: '5', description: 'd', time: '08:00' }, existing, 'x'))).toBe(false)
  })
  it('requires cast fields', () => {
    expect(Object.keys(validateCastMember({ actor: '', character: '', callTime: '' }))).toHaveLength(3)
    expect(hasErrors(validateCastMember({ actor: 'A', character: 'B', callTime: '06:00' }))).toBe(false)
  })
  it('requires shoot fields but not notes', () => {
    expect(Object.keys(validateShoot({ productionName: '', shootDate: '', location: '', crewCall: '', notes: '' }))).toHaveLength(4)
    expect(hasErrors(validateShoot(createDemoData().shoot))).toBe(false)
  })
})

describe('share links', () => {
  it('round-trips the call sheet, including unicode', () => {
    const data = createDemoData()
    data.shoot.productionName = 'Café “Río” 🎬'
    const decoded = decodeShareData(encodeShareData(data))
    expect(decoded.shoot).toEqual(data.shoot)
    expect(decoded.scenes.map(({ id, ...rest }) => rest)).toEqual(data.scenes.map(({ id, ...rest }) => rest))
    expect(decoded.cast).toHaveLength(data.cast.length)
  })
  it('returns null for garbage payloads', () => {
    expect(decodeShareData('not-valid-@@@')).toBeNull()
    expect(decodeShareData('')).toBeNull()
    expect(decodeShareData(btoa('{"v":9}'))).toBeNull()
  })
})

describe('localStorage persistence', () => {
  it('loads demo data on first visit', () => {
    const { state, status } = loadState()
    expect(status).toBe('fresh')
    expect(state.scenes.length).toBeGreaterThanOrEqual(5)
    expect(state.cast.length).toBeGreaterThanOrEqual(4)
  })
  it('saves and restores state', () => {
    const state = createDemoData()
    state.shoot.productionName = 'Changed'
    expect(saveState(state)).toBe(true)
    const restored = loadState()
    expect(restored.status).toBe('restored')
    expect(restored.state.shoot.productionName).toBe('Changed')
  })
  it('recovers from invalid JSON and keeps a backup', () => {
    window.localStorage.setItem(STORAGE_KEY, '{oops')
    const { status, state } = loadState()
    expect(status).toBe('recovered')
    expect(state.scenes.length).toBeGreaterThan(0)
    expect(window.localStorage.getItem(CORRUPT_BACKUP_KEY)).toBe('{oops')
  })
  it('recovers from valid JSON with the wrong shape', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ shoot: 5 }))
    expect(loadState().status).toBe('recovered')
  })
  it('drops malformed entries but keeps good ones', () => {
    const clean = sanitizeState({
      shoot: { productionName: 'X', shootDate: 'nope', location: 'L', crewCall: '06:00', notes: '' },
      scenes: [{ id: 'a', number: '1', description: 'ok', time: '08:00' }, { number: '', description: 'bad', time: '08:00' }, null],
      cast: [{ actor: 'A', character: 'B', callTime: '99:99' }],
    })
    expect(clean.shoot.shootDate).toBe('')
    expect(clean.scenes).toHaveLength(1)
    expect(clean.cast).toHaveLength(0)
  })
})

describe('plain-text scene list parser', () => {
  it('parses 12h and 24h times, scene numbers, setting tags, and descriptions', () => {
    const raw = [
      '07:15 - Scene 7 - EXT - DAY - Crew rehearses the opening move.',
      '2:30 PM | Sc. 12A | INT | NIGHT | Harbour master checks the manifest.',
      '5, 09:00, Pier inspection at low tide',
    ].join('\n')

    const results = parseSceneList(raw, [{ number: '3' }])
    expect(results).toHaveLength(3)
    expect(results[0]).toMatchObject({
      valid: true,
      scene: {
        number: '7',
        time: '07:15',
        setting: 'EXT',
        dayNight: 'DAY',
        description: 'Crew rehearses the opening move.',
      },
    })
    expect(results[1]).toMatchObject({
      valid: true,
      scene: {
        number: '12A',
        time: '14:30',
        setting: 'INT',
        dayNight: 'NIGHT',
        description: 'Harbour master checks the manifest.',
      },
    })
    expect(results[2]).toMatchObject({
      valid: true,
      scene: {
        number: '5',
        time: '09:00',
        setting: '',
        dayNight: '',
        description: 'Pier inspection at low tide',
      },
    })
  })

  it('flags duplicate and incomplete lines without crashing', () => {
    const raw = [
      '08:00 - Scene 3 - Duplicate of existing scene',
      'Scene 9 - Missing scheduled time',
    ].join('\n')
    const results = parseSceneList(raw, [{ number: '3' }])
    expect(results[0].valid).toBe(false)
    expect(results[0].error).toMatch(/already exists/i)
    expect(results[1].valid).toBe(false)
    expect(results[1].error).toMatch(/scheduled time/i)
  })
})
