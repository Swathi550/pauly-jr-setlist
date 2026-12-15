import { useState } from 'react'
import Button from '../common/Button'
import Field, { Segmented } from '../common/Field'
import { hasErrors, validateScene } from '../../utils/validation'

const EMPTY_SCENE = { number: '', description: '', time: '', setting: '', dayNight: '' }

export default function SceneForm({ initialValues, existingScenes, editingId = null, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY_SCENE, ...initialValues })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const update = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (submitted) setErrors(validateScene(next, existingScenes, editingId))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateScene(values, existingScenes, editingId)
    setSubmitted(true)
    setErrors(found)
    if (hasErrors(found)) return
    onSubmit({
      number: values.number.trim(),
      description: values.description.trim(),
      time: values.time,
      setting: values.setting,
      dayNight: values.dayNight,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Scene number" error={errors.number}>
          {(a11y) => (
            <input {...a11y} className="input" value={values.number} onChange={(e) => update('number', e.target.value)} placeholder="e.g. 12A" autoComplete="off" />
          )}
        </Field>
        <Field label="Scheduled time" error={errors.time}>
          {(a11y) => (
            <input {...a11y} type="time" className="input time" value={values.time} onChange={(e) => update('time', e.target.value)} />
          )}
        </Field>
      </div>
      <Field label="Description" error={errors.description}>
        {(a11y) => (
          <textarea {...a11y} rows={3} className="input resize-none" value={values.description} onChange={(e) => update('description', e.target.value)} placeholder="Who is in the scene and what happens" />
        )}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented
          legend="Setting"
          name="setting"
          value={values.setting}
          onChange={(v) => update('setting', v)}
          options={[{ value: '', label: 'Not set' }, { value: 'INT', label: 'INT' }, { value: 'EXT', label: 'EXT' }]}
        />
        <Segmented
          legend="Time of day"
          name="dayNight"
          value={values.dayNight}
          onChange={(v) => update('dayNight', v)}
          options={[{ value: '', label: 'Not set' }, { value: 'DAY', label: 'DAY' }, { value: 'NIGHT', label: 'NIGHT' }]}
        />
      </div>
      <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">
          {editingId ? 'Save scene' : 'Add scene'}
        </Button>
      </div>
    </form>
  )
}
