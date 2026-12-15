import { Calendar, Clapperboard, Clock, FileText, MapPin, Users } from 'lucide-react'
import { describeSetting } from '../../utils/schedule'
import { formatDate, formatTime } from '../../utils/time'
import paulyLogo from '../../assets/pauly-jr-logo.jpg'

function Section({ title, icon: Icon, children }) {
  return (
    <section className="print-avoid-break mt-10 first:mt-0">
      <div className="mb-4 flex items-center gap-3">
        {Icon && <Icon aria-hidden="true" size={22} strokeWidth={2} className="shrink-0 text-[#3B2A18]" />}
        <h2 className="shrink-0 font-serif text-2xl font-bold text-[#1E170D]">{title}</h2>
        <span
          aria-hidden="true"
          className="h-[2px] flex-1 bg-gradient-to-r from-[#FFD50D] via-[#FFD50D]/75 to-transparent"
        />
      </div>
      {children}
    </section>
  )
}

function Empty({ children }) {
  return (
    <p className="rounded-xl border border-[#E6DAC0]/70 bg-[#FFFBF2]/80 px-5 py-6 text-sm text-[#5C4E3A]">
      {children}
    </p>
  )
}

function settingBadgeClass(scene) {
  if (scene.dayNight === 'NIGHT') return 'bg-[#2F2114] text-[#FFD50D]'
  if (scene.setting === 'EXT' && scene.dayNight === 'DAY') return 'bg-[#FFD50D]/85 text-[#1E170D]'
  if (scene.setting === 'EXT') return 'bg-[#F5D35E] text-[#1E170D]'
  return 'bg-[#E7DCC4] text-[#3B2A18]'
}

/**
 * The call sheet as a premium typeset parchment document. Purely presentational:
 * it receives already-sorted scenes and cast, and flattens cleanly to plain white
 * paper when printed.
 */
export default function CallSheetDocument({ shoot, scenes, cast }) {
  const title = shoot.productionName || 'Untitled production'
  return (
    <div className="relative mx-auto max-w-[880px]">
      <article
        aria-label={`Call sheet for ${title}`}
        className="print-sheet relative overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_50%_32%,#FFFDF6_0%,#FAF2DF_68%,#E8D9BC_100%)] px-6 py-9 text-[#1E170D] shadow-[inset_0_0_42px_rgba(120,90,42,0.16),0_25px_60px_rgba(0,0,0,0.55)] sm:px-12 sm:py-12"
      >
        {/* Subtle curved 35mm filmstrip watermark in the top-right corner */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          className="pointer-events-none absolute -right-2 -top-2 w-48 opacity-30 print:hidden"
          fill="none"
        >
          <path d="M25 -10 C 95 15, 165 55, 230 115 L 230 62 C 175 18, 125 -8, 85 -20 Z" fill="#5C4426" />
          <path
            d="M44 -4 C 106 20, 168 56, 224 106"
            stroke="#FAF2DF"
            strokeWidth="4.5"
            strokeDasharray="6 8"
            strokeLinecap="round"
          />
          <path
            d="M78 -12 C 134 12, 186 44, 226 82"
            stroke="#FAF2DF"
            strokeWidth="4.5"
            strokeDasharray="6 8"
            strokeLinecap="round"
          />
        </svg>

        <header className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={paulyLogo}
                alt="Pauly Jr. Pictures"
                className="h-12 w-12 shrink-0 rounded-lg border border-[#2F2114]/10 object-cover shadow-sm"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2B2012]">Pauly Jr. Pictures</p>
                <p className="font-serif text-sm italic text-[#5C4E3A]">Call sheet</p>
              </div>
            </div>
            <p className="time inline-flex items-center gap-2 text-sm font-semibold text-[#2B2012]">
              <Calendar aria-hidden="true" size={16} className="text-[#3B2A18]" />
              <span>{formatDate(shoot.shootDate)}</span>
            </p>
          </div>

          <h1 className="mt-7 break-words font-serif text-4xl font-bold leading-[1.04] text-[#1E170D] sm:text-6xl">
            {title}
          </h1>
          <svg aria-hidden="true" viewBox="0 0 280 12" className="mt-2 h-3 w-64 text-[#FFD50D]" fill="none">
            <path
              d="M2 8.5C80 3 180 2 278 5.5"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </header>

        <dl className="relative z-10 mt-7 grid gap-6 rounded-2xl border border-[#DFD1B2]/70 bg-[#EFE4CC]/75 px-6 py-5 sm:grid-cols-[auto_1fr] sm:gap-10">
          <div className="flex items-center gap-4 sm:border-r sm:border-[#CBBBA0]/75 sm:pr-10">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#3B2A18]/70 text-[#3B2A18]">
              <Clock aria-hidden="true" size={20} strokeWidth={2} />
            </span>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C4E3A]">General crew call</dt>
              <dd className="mt-1.5">
                <span className="time inline-block rounded-xl bg-[#FFD50D] px-5 py-1.5 font-serif text-3xl font-bold leading-none text-[#1E170D] shadow-sm sm:text-4xl">
                  {formatTime(shoot.crewCall)}
                </span>
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5 sm:pt-1">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center text-[#3B2A18]">
              <MapPin aria-hidden="true" size={22} strokeWidth={2} />
            </span>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C4E3A]">Location</dt>
              <dd className="mt-1 whitespace-pre-line break-words text-base font-medium leading-snug text-[#1E170D] sm:text-lg">
                {shoot.location || '—'}
              </dd>
            </div>
          </div>
        </dl>

        <div className="relative z-10 mt-10">
          <Section title="Scene schedule" icon={Clapperboard}>
            {scenes.length === 0 ? (
              <Empty>No scenes scheduled.</Empty>
            ) : (
              <div>
                <div
                  aria-hidden="true"
                  className="hidden rounded-xl bg-[#2F2114] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5EFE0] shadow-sm sm:grid sm:grid-cols-[7rem_4.5rem_1fr_auto] sm:gap-x-6"
                >
                  <span>Time</span>
                  <span className="text-center">Scene</span>
                  <span>Description</span>
                  <span className="text-right">Setting</span>
                </div>
                <ol className="mt-2.5 space-y-2.5">
                  {scenes.map((scene) => (
                    <li
                      key={scene.id}
                      className="print-avoid-break grid grid-cols-[5.5rem_1fr] items-center gap-x-4 rounded-xl border border-[#E6DAC0]/75 bg-[#FFFBF2]/92 px-5 py-3.5 shadow-[0_2px_10px_rgba(47,33,20,0.06)] sm:grid-cols-[7rem_4.5rem_1fr_auto] sm:gap-x-6"
                    >
                      <time className="time text-sm font-bold text-[#1E170D] sm:text-base">{formatTime(scene.time)}</time>
                      <p className="text-sm sm:text-center">
                        <span className="text-[#5C4E3A] sm:hidden">Scene </span>
                        <span className="inline-flex min-w-[2.5rem] items-center justify-center rounded-lg bg-[#FFD50D] px-2.5 py-0.5 text-xs font-bold text-[#1E170D] shadow-sm">
                          {scene.number}
                        </span>
                      </p>
                      <p className="col-span-2 mt-1 break-words text-sm font-medium text-[#2B2012] sm:col-span-1 sm:mt-0 sm:text-[15px]">
                        {scene.description}
                      </p>
                      {describeSetting(scene) && (
                        <p className="col-span-2 mt-1.5 sm:col-span-1 sm:mt-0 sm:text-right">
                          <span
                            className={`inline-block rounded-lg px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${settingBadgeClass(scene)}`}
                          >
                            {describeSetting(scene)}
                          </span>
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </Section>

          <Section title="Cast" icon={Users}>
            {cast.length === 0 ? (
              <Empty>No cast called.</Empty>
            ) : (
              <div>
                <div
                  aria-hidden="true"
                  className="hidden rounded-xl bg-[#2F2114] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5EFE0] shadow-sm sm:grid sm:grid-cols-[7rem_1fr_1fr] sm:gap-x-6"
                >
                  <span>Time</span>
                  <span>Actor</span>
                  <span>Character</span>
                </div>
                <ol className="mt-2.5 space-y-2.5">
                  {cast.map((member) => (
                    <li
                      key={member.id}
                      className="print-avoid-break grid grid-cols-[5.5rem_1fr] items-center gap-x-4 rounded-xl border border-[#E6DAC0]/75 bg-[#FFFBF2]/92 px-5 py-3.5 shadow-[0_2px_10px_rgba(47,33,20,0.06)] sm:grid-cols-[7rem_1fr_1fr] sm:gap-x-6"
                    >
                      <time className="time text-sm font-bold text-[#1E170D] sm:text-base">{formatTime(member.callTime)}</time>
                      <p className="break-words font-semibold text-[#1E170D]">{member.actor}</p>
                      <p className="col-start-2 break-words text-sm text-[#5C4E3A] sm:col-start-auto sm:text-[15px]">
                        {member.character}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </Section>

          {shoot.notes.trim() && (
            <Section title="Production notes" icon={FileText}>
              <div className="rounded-xl border border-[#E6DAC0]/75 bg-[#FFFBF2]/92 px-5 py-4 shadow-[0_2px_10px_rgba(47,33,20,0.06)]">
                <p className="whitespace-pre-line break-words font-serif text-base leading-relaxed text-[#2B2012] sm:text-lg">
                  {shoot.notes}
                </p>
              </div>
            </Section>
          )}
        </div>

        <footer className="relative z-10 mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-[#CBBBA0]/60 pt-4 text-xs text-[#5C4E3A]">
          <div className="flex items-center gap-2">
            <img src={paulyLogo} alt="" aria-hidden="true" className="h-6 w-6 rounded-sm object-cover" />
            <span className="font-serif text-sm font-medium text-[#1E170D]">Pauly Jr. Pictures · Setlist</span>
          </div>
          <span>Every scene. Every call. In sync.</span>
        </footer>
      </article>
    </div>
  )
}
