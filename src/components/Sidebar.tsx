import { ArrowLeft, Bookmark, BookOpen, CircleDot, Compass, Home, Layers3, Users, X } from 'lucide-react'
import { ui } from '../lib/i18n'
import type { LastRead, View } from '../lib/types'

interface SidebarProps {
  view: View
  onNavigate: (view: View) => void
  lastRead: LastRead | null
  onContinue: () => void
  open: boolean
  onClose: () => void
}

const NAV_ITEMS: Array<{ id: View; label: string; icon: typeof Home }> = [
  { id: 'home', label: ui.nav.home, icon: Home },
  { id: 'surahs', label: ui.nav.quran, icon: BookOpen },
  { id: 'juz', label: ui.nav.juz, icon: Layers3 },
  { id: 'tasbih', label: ui.nav.tasbih, icon: CircleDot },
  { id: 'bookmarks', label: ui.nav.bookmarks, icon: Bookmark },
  { id: 'khatmahs', label: ui.nav.sharedKhatmah, icon: Users },
]

export function Sidebar({ view, onNavigate, lastRead, onContinue, open, onClose }: SidebarProps) {
  return (
    <>
      {open && <button className="sidebar-scrim" aria-label={ui.nav.closeMenu} onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span>ن</span>
          </div>
          <div>
            <div className="brand-name" dir="rtl" lang="ar">نور</div>
            <div className="brand-tagline" dir="rtl" lang="ar">مستكشف القرآن</div>
          </div>
          <button className="icon-button sidebar-close" onClick={onClose} aria-label={ui.nav.closeMenu}>
            <X size={18} />
          </button>
        </div>

        <nav className="nav-list" aria-label={ui.nav.main}>
          <p className="nav-label">{ui.nav.menu}</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active =
              view === item.id ||
              (view === 'reader' && item.id === 'surahs') ||
              (view === 'feelings' && item.id === 'home') ||
              (view === 'khatmah' && item.id === 'khatmahs')
            return (
              <button
                key={item.id}
                className={`nav-item ${active ? 'nav-item--active' : ''}`}
                onClick={() => {
                  onNavigate(item.id)
                  onClose()
                }}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
                {active && <span className="nav-dot" />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          {lastRead ? (
            <button className="continue-card" onClick={onContinue}>
              <div className="continue-head">
                <Compass size={16} />
                <span>{ui.nav.continueReading}</span>
              </div>
              <strong dir="rtl" lang="ar">{lastRead.surahName}</strong>
              <span className="continue-meta">
                {ui.pages.ayah} <b dir="ltr">{lastRead.ayah}</b>
              </span>
              <span className="continue-arrow">
                {ui.continue.open} <ArrowLeft size={14} />
              </span>
            </button>
          ) : (
            <div className="sidebar-quote" dir="rtl">
              وَقُل رَّبِّ زِدْنِي عِلْمًا
              <span>«اللهم زدني علماً وهدىً»</span>
            </div>
          )}

          <div className="sidebar-footer">
            <span className="status-dot" />
            <span>
              {ui.home.madeBy} <strong>Dhia</strong>
            </span>
          </div>
        </div>
      </aside>
    </>
  )
}
