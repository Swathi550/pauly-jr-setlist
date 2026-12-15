export default function PageHeader({ title, description, icon: Icon, actions }) {
  return (
    <header className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between print:hidden">
      <div className="flex items-start gap-3.5">
        {Icon && <Icon aria-hidden="true" size={28} strokeWidth={1.85} className="mt-2 shrink-0 text-[#FFD50D]" />}
        <div className={Icon ? 'border-l border-[#FFD50D]/60 pl-4' : ''}>
          <h1 className="font-serif text-4xl font-bold leading-tight text-[#FAF6EA] sm:text-5xl">{title}</h1>
          <svg aria-hidden="true" viewBox="0 0 180 10" className="mt-1 h-2.5 w-32 text-[#FFD50D]" fill="none">
            <path d="M2 7C50 2 115 2 178 5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
          {description && <p className="mt-2 max-w-prose font-serif italic text-[#B8B09C]">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3 sm:pt-2">{actions}</div>}
    </header>
  )
}
