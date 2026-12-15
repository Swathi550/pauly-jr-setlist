const VARIANTS = {
  primary: 'bg-[#FFD50D] text-[#060505] hover:bg-[#E6BF00] border border-[#FFD50D] font-semibold',
  secondary: 'bg-white/10 text-white border border-white/20 hover:bg-white/15 hover:border-[#FFD50D]/60',
  dark: 'bg-white/10 text-white border border-white/25 hover:bg-white/20 hover:border-[#FFD50D] hover:text-white',
  ghost: 'text-[#E8E2D0] border border-transparent hover:bg-white/10 hover:text-white',
  danger: 'bg-danger text-white border border-danger hover:bg-[#8c3525]',
}

const BASE =
  'inline-flex min-h-[40px] items-center justify-center gap-2 rounded px-4 text-sm font-medium transition-colors disabled:opacity-50'

/** An <a> that looks like a button, for navigation (avoids nesting a button inside a link). */
export function ButtonLink({ variant = 'secondary', icon: Icon, children, className = '', ...props }) {
  return (
    <a className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
      {Icon && <Icon aria-hidden="true" size={16} strokeWidth={1.75} />}
      {children}
    </a>
  )
}

export default function Button({
  variant = 'secondary',
  icon: Icon,
  children,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" size={16} strokeWidth={1.75} />}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, tone = 'default', className = '', ...props }) {
  const tones = {
    default: 'text-[#B8B09C] hover:text-white hover:bg-white/10',
    danger: 'text-[#B8B09C] hover:text-[#F87171] hover:bg-red-500/15',
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 items-center justify-center rounded transition-colors ${tones[tone]} ${className}`}
      {...props}
    >
      <Icon aria-hidden="true" size={17} strokeWidth={1.75} />
    </button>
  )
}
