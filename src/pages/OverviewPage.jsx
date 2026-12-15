import { ArrowRight, Calendar, Clapperboard, Clock, FileText, Film, MapPin, Pencil, Users } from 'lucide-react'
import { ButtonLink } from '../components/common/Button'
import { useCallSheet } from '../hooks/useCallSheetStore'
import { getUpcomingScene } from '../utils/schedule'
import { formatDate, formatTime } from '../utils/time'
import sceneTrawler from '../assets/scene-trawler.jpg'

const UPCOMING_COPY = {
  next: 'Next scene',
  first: 'First scene of the day',
  wrapped: 'Shoot day complete',
}

export default function OverviewPage() {
  const { shoot, scenes, cast } = useCallSheet()
  const upcoming = getUpcomingScene(scenes, shoot.shootDate)
  const upcomingBadges = upcoming?.scene ? [upcoming.scene.setting, upcoming.scene.dayNight].filter(Boolean) : []

  return (
    <div className="sidebar-safe-pl relative z-10 flex flex-1 items-center text-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-10 sm:py-14 lg:pl-[24%] lg:pr-12">
        <div className="max-w-2xl">
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D6D1C4]">Production</p>
            <h1 className="mt-2.5 break-words font-serif text-5xl font-medium leading-[1.03] text-white sm:text-7xl">
              {shoot.productionName || 'Untitled production'}
            </h1>
            <svg aria-hidden="true" viewBox="0 0 220 12" className="mt-2 h-3 w-44 text-[#FFD50D]" fill="none">
              <path
                d="M2 8.5C58 2.5 140 1.5 218 5.5"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#DED9CB]">
              <span className="inline-flex items-center gap-2">
                <Calendar aria-hidden="true" size={16} className="text-[#FFD50D]" />
                <span>{formatDate(shoot.shootDate)}</span>
              </span>
              <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                |
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden="true" size={16} className="text-[#FFD50D]" />
                <span>{shoot.location || 'No location set'}</span>
              </span>
            </div>
          </section>

          <dl className="mt-8 flex max-w-2xl flex-nowrap items-center justify-between gap-x-2.5 border-y border-white/15 py-4 sm:justify-start sm:gap-x-10 sm:py-5">
            <a href="#/callsheet" className="group flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#FFD50D]/60 text-[#FFD50D] transition-colors group-hover:bg-[#FFD50D] group-hover:text-[#060505] sm:h-10 sm:w-10">
                <Clock aria-hidden="true" size={16} strokeWidth={2} className="sm:h-[18px] sm:w-[18px]" />
              </span>
              <div className="min-w-0">
                <dt className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B8B09C] sm:text-[11px] sm:tracking-[0.14em]">
                  General Crew Call
                </dt>
                <dd className="time mt-1 whitespace-nowrap font-serif text-xl font-bold leading-none text-[#FFD50D] sm:text-3xl">
                  {formatTime(shoot.crewCall)}
                </dd>
              </div>
            </a>

            <span aria-hidden="true" className="h-8 w-px shrink-0 bg-white/15 sm:h-10" />

            <a href="#/scenes" className="group block shrink-0">
              <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B8B09C] sm:gap-1.5 sm:text-[11px] sm:tracking-[0.14em]">
                <Film aria-hidden="true" size={12} className="text-[#FFD50D] sm:h-[13px] sm:w-[13px]" />
                <span>Scenes</span>
              </dt>
              <dd className="mt-1 font-serif text-xl font-bold leading-none text-[#FAF6EA] transition-colors group-hover:text-[#FFD50D] sm:text-3xl">
                {scenes.length}
              </dd>
            </a>

            <span aria-hidden="true" className="h-8 w-px shrink-0 bg-white/15 sm:h-10" />

            <a href="#/cast" className="group block shrink-0">
              <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B8B09C] sm:gap-1.5 sm:text-[11px] sm:tracking-[0.14em]">
                <Users aria-hidden="true" size={12} className="text-[#FFD50D] sm:h-[13px] sm:w-[13px]" />
                <span>Cast</span>
              </dt>
              <dd className="mt-1 font-serif text-xl font-bold leading-none text-[#FAF6EA] transition-colors group-hover:text-[#FFD50D] sm:text-3xl">
                {cast.length}
              </dd>
            </a>
          </dl>

          <section
            aria-labelledby="upcoming-heading"
            className="relative mt-6 max-w-2xl overflow-hidden rounded-xl border border-white/15 bg-[#15130F]/88 text-white shadow-xl backdrop-blur-sm"
          >
            {upcoming?.scene && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[66%] sm:block">
                <img src={sceneTrawler} alt="" className="h-full w-full object-cover object-center opacity-100" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#15130F] via-[#15130F]/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-l from-[#15130F]/60 via-transparent to-transparent" />
              </div>
            )}

            <div className="relative z-10 px-5 py-4 sm:px-6 sm:py-5">
              {upcoming === null ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 id="upcoming-heading" className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFD50D]">
                      No scenes yet
                    </h2>
                    <p className="mt-1 text-sm text-[#D6D1C4]">Add the first scene to see what’s coming up.</p>
                  </div>
                  <a
                    href="#/scenes"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD50D] hover:underline"
                  >
                    Go to scenes <ArrowRight aria-hidden="true" size={15} />
                  </a>
                </div>
              ) : upcoming.scene === null ? (
                <div>
                  <h2 id="upcoming-heading" className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFD50D]">
                    {UPCOMING_COPY[upcoming.kind]}
                  </h2>
                  <p className="mt-1 text-sm text-[#D6D1C4]">There are no scenes left on this shoot day.</p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFD50D]/10 text-[#FFD50D]"
                    >
                      <Clapperboard size={22} strokeWidth={1.75} />
                    </span>
                    <div>
                      <h2 id="upcoming-heading" className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6D1C4]">
                        Next scene
                      </h2>
                      <span className="sr-only">{UPCOMING_COPY[upcoming.kind]}</span>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="time font-serif text-xl font-semibold text-white">
                          {formatTime(upcoming.scene.time)}
                        </span>
                        <span aria-hidden="true" className="text-white/30">
                          |
                        </span>
                        <span className="text-base font-medium text-white">Scene {upcoming.scene.number}</span>
                        {upcomingBadges.map((badge) => (
                          <span
                            key={badge}
                            className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E6DFC8]"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                      <p className="mt-1 text-sm text-[#D6D1C4]">{upcoming.scene.description}</p>
                    </div>
                  </div>
                  <a
                    href="#/scenes"
                    aria-label="View scenes schedule"
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFD50D] text-[#060505] shadow-md transition-transform hover:scale-105 hover:bg-[#E6BF00] sm:flex"
                  >
                    <ArrowRight aria-hidden="true" size={18} strokeWidth={2} />
                  </a>
                </div>
              )}
            </div>
          </section>

          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="#/callsheet" variant="primary" icon={FileText}>
              Open Call Sheet
            </ButtonLink>
            <ButtonLink href="#/details" variant="dark" icon={Pencil}>
              Edit Shoot Details
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  )
}
