import { useEffect, useState } from 'react'
import {
  Clapperboard,
  FileText,
  Film,
  Home,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react'
import ConfirmDialog from '../common/ConfirmDialog'
import ToastViewport from '../common/ToastViewport'
import { useCallSheet } from '../../hooks/useCallSheetStore'
import { useToast } from '../../hooks/useToast'
import paulyLogo from '../../assets/pauly-jr-logo.jpg'
import reelImg from '../../assets/studio-reel.jpg'
import studioBackdrop from '../../assets/studio-backdrop.jpg'

export const NAV_ITEMS = [
  { name: 'overview', label: 'Overview', icon: Home },
  { name: 'details', label: 'Shoot Details', icon: Clapperboard },
  { name: 'scenes', label: 'Scenes', icon: Film },
  { name: 'cast', label: 'Cast', icon: Users },
  { name: 'callsheet', label: 'Call Sheet', icon: FileText },
]

export function Wordmark({ label = 'Pauly Jr. Pictures — Setlist home' }) {
  return (
    <a href="#/overview" className="flex items-center gap-3 rounded py-1" aria-label={label}>
      <img
        src={paulyLogo}
        alt="Pauly Jr. Pictures"
        className="h-10 w-10 shrink-0 rounded-[4px] object-cover"
      />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[19px] font-medium tracking-tightest text-white">Pauly Jr. Pictures</span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A8A292]">Setlist</span>
      </span>
    </a>
  )
}

export default function AppShell({ route, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const { saveFailed, resetToDemo } = useCallSheet()
  const { notify } = useToast()

  useEffect(() => setMenuOpen(false), [route])
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleReset = () => {
    resetToDemo()
    setConfirmingReset(false)
    notify('Demo data restored')
    window.location.hash = '#/overview'
  }

  return (
    <div
      style={{ '--sidebar-offset': collapsed ? '76px' : '240px' }}
      className="relative flex min-h-dvh flex-col bg-[#0B0A08]"
    >
      {/* Shared dark cinema studio backdrop across all pages */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0A08] print:hidden">
        <img
          src={studioBackdrop}
          alt=""
          className="h-full w-full object-cover object-[28%_center] opacity-90 sm:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A08]/45 via-[#0B0A08]/35 to-[#0B0A08]/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0A08]/45 via-transparent to-[#0B0A08]/55" />
      </div>

      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[#FFD50D] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#060505]"
      >
        Skip to content
      </a>

      {/* Mobile header */}
      <header className="relative z-30 border-b border-white/10 bg-[#0B0A08]/95 text-white backdrop-blur-md md:hidden print:hidden">
        <div className="flex h-16 items-center justify-between px-5">
          <Wordmark label="Setlist home" />
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded text-white"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" size={20} strokeWidth={1.75} /> : <Menu aria-hidden="true" size={20} strokeWidth={1.75} />}
          </button>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-white/10 bg-[#0B0A08] px-4 pb-4">
            <ul className="space-y-1 pt-2">
              {NAV_ITEMS.map(({ name, label, icon: Icon }) => {
                const active = route === name
                return (
                  <li key={name}>
                    <a
                      href={`#/${name}`}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm transition-colors ${
                        active ? 'bg-[#FFD50D] font-semibold text-[#060505]' : 'text-[#C8C3B5] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon aria-hidden="true" size={17} strokeWidth={1.9} />
                      <span>{label}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
      </header>

      {/* Desktop diagonal golden-edged sidebar merged into the studio canvas */}
      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col transition-[width] duration-300 ease-out md:flex print:hidden ${
          collapsed ? 'w-[76px] border-r border-[#FFD50D]/70 bg-[#090806]/95' : 'w-60'
        }`}
      >
        <div
          style={collapsed ? undefined : { clipPath: 'polygon(0 0, 100% 0, 78% 100%, 0 100%)' }}
          className="relative flex h-full w-full flex-col overflow-hidden bg-[#090806]/92 text-white backdrop-blur-md"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-64 overflow-hidden">
            <img src={reelImg} alt="" className="h-full w-full scale-110 object-cover object-left-bottom opacity-70" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090806]/75 via-[#090806]/35 to-[#090806]" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#090806]/60 via-transparent to-transparent" />
          </div>

          <div className={`relative z-10 flex items-center pt-3 ${collapsed ? 'justify-center px-2' : 'justify-end px-4'}`}>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#C8C3B5] transition-colors hover:bg-white/10 hover:text-[#FFD50D]"
            >
              {collapsed ? <PanelLeftOpen aria-hidden="true" size={17} /> : <PanelLeftClose aria-hidden="true" size={17} />}
            </button>
          </div>

          <div
            className={`relative z-10 flex flex-col items-center text-center transition-all duration-300 ${
              collapsed ? 'px-2 pb-5 pt-2' : 'pb-6 pl-4 pr-8 pt-1'
            }`}
          >
            <a
              href="#/overview"
              aria-label="Pauly Jr. Pictures — Setlist home"
              className="group flex flex-col items-center rounded-lg focus-visible:outline-[#FFD50D]"
            >
              <img
                src={paulyLogo}
                alt="Pauly Jr. Pictures"
                className={`rounded-xl object-cover shadow-md transition-all duration-300 group-hover:scale-[1.03] ${
                  collapsed ? 'h-10 w-10' : 'h-14 w-14'
                }`}
              />
              {!collapsed && (
                <>
                  <span className="mt-3 font-serif text-xl font-medium tracking-tight text-white">Setlist</span>
                  <span className="mt-0.5 text-xs text-[#9C9789]">Production Call Sheet</span>
                </>
              )}
            </a>
          </div>

          <nav aria-label="Main" className={`relative z-10 flex-1 py-2 ${collapsed ? 'px-2.5' : 'pl-3.5 pr-9'}`}>
            <ul className="space-y-1.5">
              {NAV_ITEMS.map(({ name, label, icon: Icon }) => {
                const active = route === name
                return (
                  <li key={name}>
                    <a
                      href={`#/${name}`}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? label : undefined}
                      className={`flex items-center rounded-xl text-sm transition-all ${
                        collapsed ? 'mx-auto h-11 w-11 justify-center' : 'gap-3 px-3.5 py-2.5'
                      } ${
                        active
                          ? 'bg-[#FFD50D] font-semibold text-[#060505] shadow-sm'
                          : 'font-normal text-[#C8C3B5] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon aria-hidden="true" size={18} strokeWidth={1.9} className="shrink-0" />
                      <span className={collapsed ? 'sr-only' : ''}>{label}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className={`relative z-10 pb-5 pt-2 ${collapsed ? 'px-2.5' : 'pl-3.5 pr-14'}`}>
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              title={collapsed ? 'Reset Demo Data' : undefined}
              className={`flex items-center rounded-xl text-xs font-medium text-[#D6D1C4] transition-colors hover:bg-white/10 hover:text-white ${
                collapsed ? 'mx-auto h-10 w-10 justify-center' : 'w-full gap-2.5 px-3 py-2'
              }`}
            >
              <RotateCcw aria-hidden="true" size={15} className="shrink-0" />
              <span className={collapsed ? 'sr-only' : ''}>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* Crisp golden diagonal edge accent */}
        {!collapsed && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <line
              x1="100"
              y1="0"
              x2="78"
              y2="100"
              stroke="#FFD50D"
              strokeOpacity="0.75"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {saveFailed && (
          <div role="alert" className="sidebar-safe-pl border-b border-line bg-[#FFF6CC] print:hidden">
            <p className="mx-auto flex max-w-7xl items-start gap-2 px-5 py-3 text-sm text-[#060505] sm:px-8">
              <TriangleAlert aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[#8A6D00]" />
              Changes can’t be saved in this browser (storage is blocked or full). Share the call sheet link to keep a copy.
            </p>
          </div>
        )}

        <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none print:block">
          {children}
        </main>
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
      <ToastViewport />
    </div>
  )
}
