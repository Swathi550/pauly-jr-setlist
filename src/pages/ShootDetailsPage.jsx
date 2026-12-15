import { useState } from 'react'
import { Calendar, Check, Clapperboard, FileText, MapPin, RotateCcw, Users } from 'lucide-react'
import Button from '../components/common/Button'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Field from '../components/common/Field'
import { useCallSheet } from '../hooks/useCallSheetStore'
import { useToast } from '../hooks/useToast'
import { hasErrors, validateShoot } from '../utils/validation'

export default function ShootDetailsPage() {
  const { shoot, updateShoot, resetToDemo } = useCallSheet()
  const { notify } = useToast()
  const [values, setValues] = useState(shoot)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const isDirty = JSON.stringify(values) !== JSON.stringify(shoot)

  const update = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (submitted) setErrors(validateShoot(next))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateShoot(values)
    setSubmitted(true)
    setErrors(found)
    if (hasErrors(found)) return
    const cleaned = {
      productionName: values.productionName.trim(),
      shootDate: values.shootDate,
      location: values.location.trim(),
      crewCall: values.crewCall,
      notes: values.notes.trim(),
    }
    updateShoot(cleaned)
    setValues(cleaned)
    notify('Shoot details saved')
  }

  const handleReset = () => {
    resetToDemo()
    setConfirmingReset(false)
    notify('Demo data restored')
    window.location.hash = '#/overview'
  }

  return (
    <div className="sidebar-safe-pl relative z-10 flex-1">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-12 lg:pl-[24%] lg:pr-12">
        <form onSubmit={handleSubmit} noValidate>
          <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              <Clapperboard aria-hidden="true" size={28} strokeWidth={1.85} className="mt-2 shrink-0 text-[#FFD50D]" />
              <div className="border-l border-[#FFD50D]/60 pl-4">
                <h1 className="font-serif text-4xl font-bold leading-tight text-[#FAF6EA] sm:text-5xl">
                  Shoot{' '}
                  <span className="relative inline-block">
                    Details
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 12"
                      className="absolute -bottom-1 left-0 h-2.5 w-full text-[#FFD50D]"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 8.5C52 2.5 118 2 178 5.5"
                        stroke="currentColor"
                        strokeWidth="3.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
                <p className="mt-2 font-serif text-base italic text-[#B8B09C]">
                  The basics that appear at the top of every call sheet.
                </p>
              </div>
            </div>
            <div className="shrink-0 sm:pt-2">
              <Button
                type="submit"
                variant="primary"
                icon={Check}
                disabled={!isDirty}
                className="rounded-xl px-5 shadow-md disabled:opacity-90"
              >
                Save changes
              </Button>
            </div>
          </header>

          <div className="space-y-5">
            <Field label="Production name" icon={Clapperboard} error={errors.productionName}>
              {(a11y) => (
                <input
                  {...a11y}
                  className="input"
                  value={values.productionName}
                  onChange={(e) => update('productionName', e.target.value)}
                  autoComplete="off"
                />
              )}
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Shoot date" icon={Calendar} error={errors.shootDate}>
                {(a11y) => (
                  <input
                    {...a11y}
                    type="date"
                    className="input time"
                    value={values.shootDate}
                    onChange={(e) => update('shootDate', e.target.value)}
                  />
                )}
              </Field>
              <Field label="General crew call" icon={Users} error={errors.crewCall}>
                {(a11y) => (
                  <input
                    {...a11y}
                    type="time"
                    className="input time"
                    value={values.crewCall}
                    onChange={(e) => update('crewCall', e.target.value)}
                  />
                )}
              </Field>
            </div>
            <Field
              label="Shoot location"
              icon={MapPin}
              error={errors.location}
              hint="Include the street address so the crew can navigate."
            >
              {(a11y) => (
                <input
                  {...a11y}
                  className="input"
                  value={values.location}
                  onChange={(e) => update('location', e.target.value)}
                  autoComplete="off"
                />
              )}
            </Field>
            <Field
              label="Production notes"
              icon={FileText}
              optional
              error={errors.notes}
              hint="Parking, weather, catering, safety. Line breaks are kept on the call sheet."
            >
              {(a11y) => (
                <textarea
                  {...a11y}
                  rows={4}
                  className="input"
                  value={values.notes}
                  onChange={(e) => update('notes', e.target.value)}
                />
              )}
            </Field>
            {isDirty && <p className="text-sm font-medium text-[#FFD50D]">You have unsaved changes.</p>}
          </div>
        </form>

        <section className="mt-14 border-t border-white/10 pt-8">
          <h2 className="text-2xl text-[#FAF6EA]">Demo data</h2>
          <p className="mt-2 text-sm text-[#B8B09C]">
            Replace everything in this browser with the sample production, “Malabar Tides”. Your current shoot details, scenes and cast will be lost.
          </p>
          <Button className="mt-5" icon={RotateCcw} onClick={() => setConfirmingReset(true)}>
            Reset to demo data
          </Button>
        </section>
      </div>

      {confirmingReset && (
        <ConfirmDialog
          title="Reset to demo data?"
          message="This replaces all shoot details, scenes and cast in this browser with the sample production. This can’t be undone."
          confirmLabel="Reset data"
          onConfirm={handleReset}
          onCancel={() => setConfirmingReset(false)}
        />
      )}
    </div>
  )
}
