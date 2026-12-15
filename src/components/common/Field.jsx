import { useId } from 'react'

/**
 * Labelled form field. `children` is a render function that receives the
 * accessibility props (id, aria-invalid, aria-describedby) for the control.
 */
export default function Field({ label, icon: Icon, error, hint, optional = false, children, className = '' }) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm font-semibold text-[#FAF6EA]">
        <span className="inline-flex items-center gap-2">
          {Icon && <Icon aria-hidden="true" size={16} strokeWidth={1.9} className="text-[#FFD50D]" />}
          <span>{label}</span>
        </span>
        {optional && <span className="font-serif text-xs font-normal italic text-[#B8B09C]">Optional</span>}
      </label>
      {children({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy })}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 font-serif text-xs italic text-[#A8A08E]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[#F28B76]">
          {error}
        </p>
      )}
    </div>
  )
}

/** Radio-based segmented control for short optional choices (e.g. INT / EXT). */
export function Segmented({ legend, name, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="mb-1.5 flex w-full items-baseline justify-between text-sm font-medium text-[#FAF6EA]">
        <span>{legend}</span>
        <span className="font-serif text-xs font-normal italic text-[#B8B09C]">Optional</span>
      </legend>
      <div className="flex overflow-hidden rounded-xl border border-white/15 bg-[#14110D]/80">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex-1 cursor-pointer border-l border-white/15 text-center first:border-l-0"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="block px-3 py-2.5 text-sm text-[#B8B09C] transition-colors peer-checked:bg-[#FFD50D] peer-checked:font-semibold peer-checked:text-[#060505] peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-[#FFD50D]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
