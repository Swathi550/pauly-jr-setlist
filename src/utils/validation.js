import { isValidDate, isValidTime } from './time'

const isBlank = (value) => typeof value !== 'string' || value.trim() === ''

export const LIMITS = { name: 80, description: 240, notes: 2000, number: 10 }

export function validateScene(values, existingScenes = [], editingId = null) {
  const errors = {}
  const number = (values.number ?? '').trim()
  if (!number) errors.number = 'Enter a scene number.'
  else if (number.length > LIMITS.number) errors.number = `Keep the scene number under ${LIMITS.number} characters.`
  else if (
    existingScenes.some(
      (scene) => scene.id !== editingId && scene.number.trim().toLowerCase() === number.toLowerCase(),
    )
  )
    errors.number = `Scene ${number} already exists. Use a different number.`

  if (isBlank(values.description)) errors.description = 'Add a short description of the scene.'
  else if (values.description.trim().length > LIMITS.description)
    errors.description = `Keep the description under ${LIMITS.description} characters.`

  if (!values.time) errors.time = 'Set a scheduled time.'
  else if (!isValidTime(values.time)) errors.time = 'Enter a valid time.'
  return errors
}

export function validateCastMember(values) {
  const errors = {}
  if (isBlank(values.actor)) errors.actor = 'Enter the actor’s name.'
  else if (values.actor.trim().length > LIMITS.name) errors.actor = `Keep the name under ${LIMITS.name} characters.`
  if (isBlank(values.character)) errors.character = 'Enter the character’s name.'
  else if (values.character.trim().length > LIMITS.name)
    errors.character = `Keep the name under ${LIMITS.name} characters.`
  if (!values.callTime) errors.callTime = 'Set a call time.'
  else if (!isValidTime(values.callTime)) errors.callTime = 'Enter a valid time.'
  return errors
}

export function validateShoot(values) {
  const errors = {}
  if (isBlank(values.productionName)) errors.productionName = 'Enter the production name.'
  else if (values.productionName.trim().length > LIMITS.name)
    errors.productionName = `Keep the name under ${LIMITS.name} characters.`
  if (!values.shootDate) errors.shootDate = 'Choose the shoot date.'
  else if (!isValidDate(values.shootDate)) errors.shootDate = 'Enter a valid date.'
  if (isBlank(values.location)) errors.location = 'Enter the shoot location.'
  if (!values.crewCall) errors.crewCall = 'Set the general crew call.'
  else if (!isValidTime(values.crewCall)) errors.crewCall = 'Enter a valid time.'
  if ((values.notes ?? '').length > LIMITS.notes)
    errors.notes = `Keep notes under ${LIMITS.notes} characters.`
  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0
