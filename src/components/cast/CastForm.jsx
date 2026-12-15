import { useState } from 'react'
import Button from '../common/Button'
import Field from '../common/Field'
import { hasErrors, validateCastMember } from '../../utils/validation'

const EMPTY_MEMBER = { actor: '', character: '', callTime: '' }

export default function CastForm({ initialValues, editing = false, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY_MEMBER, ...initialValues })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const update = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (submitted) setErrors(validateCastMember(next))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateCastMember(values)
    setSubmitted(true)
    setErrors(found)
    if (hasErrors(found)) return
    onSubmit({ actor: values.actor.trim(), character: values.character.trim(), callTime: values.callTime })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Actor name" error={errors.actor}>
        {(a11y) => <input {...a11y} className="input" value={values.actor} onChange={(e) => update('actor', e.target.value)} autoComplete="off" />}
      </Field>
      <Field label="Character name" error={errors.character}>
        {(a11y) => <input {...a11y} className="input" value={values.character} onChange={(e) => update('character', e.target.value)} autoComplete="off" />}
      </Field>
      <Field label="Call time" error={errors.callTime}>
        {(a11y) => <input {...a11y} type="time" className="input time" value={values.callTime} onChange={(e) => update('callTime', e.target.value)} />}
      </Field>
      <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">
          {editing ? 'Save cast member' : 'Add cast member'}
        </Button>
      </div>
    </form>
  )
}
