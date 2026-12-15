import { isValidTime } from './time'
import { validateScene } from './validation'

const TIME_PATTERN = /\b(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i
const EXPLICIT_SCENE_PATTERN = /\b(?:scene|sc\.?)\s*#?\s*([0-9]+[a-z]?)\b/i
const LEADING_NUMBER_PATTERN = /^([0-9]+[a-z]?)(?=\s*(?:[.)\-:|,]|\s))/i
const SETTING_PATTERN = /\b(INT|EXT)\b/i
const DAY_NIGHT_PATTERN = /\b(DAY|NIGHT)\b/i

function to24Hour(match) {
  if (match[3]) {
    let hour = Number(match[1])
    const minute = match[2]
    const period = match[3].toUpperCase()
    if (period === 'PM' && hour !== 12) hour += 12
    if (period === 'AM' && hour === 12) hour = 0
    return `${String(hour).padStart(2, '0')}:${minute}`
  }
  const hour = String(Number(match[4])).padStart(2, '0')
  const minute = match[5]
  const candidate = `${hour}:${minute}`
  return isValidTime(candidate) ? candidate : ''
}

function cleanDescription(text) {
  return text
    .replace(/\b(?:INT\.?\/EXT\.?|I\/E)\b/gi, ' ')
    .replace(/^(?:[\s\-–—|,:;.])+/g, '')
    .replace(/(?:[\s\-–—|,:;])+$/g, '')
    .replace(/\s*(?:[-–—|]\s*){2,}/g, ' — ')
    .replace(/^(?:[\s\-–—|,:;.])+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * Parses a plain-text list of scenes (one per line) into structured scene objects
 * and marks any invalid or duplicate entries before importing.
 */
export function parseSceneList(rawText, existingScenes = []) {
  const lines = String(rawText ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const seenNumbers = new Set(existingScenes.map((s) => s.number.trim().toLowerCase()))

  return lines.map((raw, index) => {
    let working = raw

    // 1. Extract time (12h or 24h)
    let time = ''
    const timeMatch = working.match(TIME_PATTERN)
    if (timeMatch) {
      time = to24Hour(timeMatch)
      working = working.replace(timeMatch[0], ' ')
    }

    // 2. Extract scene number (explicit "Scene 12A" / "Sc. 4" first, otherwise leading token)
    let number = ''
    const explicitMatch = working.match(EXPLICIT_SCENE_PATTERN)
    if (explicitMatch) {
      number = explicitMatch[1].toUpperCase()
      working = working.replace(explicitMatch[0], ' ')
    } else {
      const trimmed = working.replace(/^[-–—|,:.\s]+/, '')
      const leadingMatch = trimmed.match(LEADING_NUMBER_PATTERN)
      if (leadingMatch) {
        number = leadingMatch[1].toUpperCase()
        working = trimmed.slice(leadingMatch[0].length)
      }
    }

    // 3. Extract optional INT/EXT and DAY/NIGHT tags
    let setting = ''
    const settingMatch = working.match(SETTING_PATTERN)
    if (settingMatch) {
      setting = settingMatch[1].toUpperCase()
      working = working.replace(/\b(?:INT|EXT)\.?(?=\s|$|[-–—|,/:])/i, ' ')
    }

    let dayNight = ''
    const dayNightMatch = working.match(DAY_NIGHT_PATTERN)
    if (dayNightMatch) {
      dayNight = dayNightMatch[1].toUpperCase()
      working = working.replace(/\b(?:DAY|NIGHT)\.?(?=\s|$|[-–—|,/:])/i, ' ')
    }

    const description = cleanDescription(working)
    const scene = { number, time, setting, dayNight, description }
    const fieldErrors = validateScene(scene, existingScenes)
    const normalizedNum = number.trim().toLowerCase()

    let error = ''
    if (fieldErrors.number) error = fieldErrors.number
    else if (seenNumbers.has(normalizedNum)) error = `Scene ${number} is already listed.`
    else if (fieldErrors.time) error = fieldErrors.time
    else if (fieldErrors.description) error = fieldErrors.description

    if (!error && normalizedNum) seenNumbers.add(normalizedNum)

    return {
      key: `${index}-${raw}`,
      raw,
      scene,
      error,
      valid: !error,
    }
  })
}
