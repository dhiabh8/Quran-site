import {
  BookOpen,
  Bookmark,
  CircleDot,
  Clock3,
  Home,
  Layers3,
  Settings2,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ui } from '../lib/i18n'
import type { View } from '../lib/types'

interface BottomNavProps {
  view: View
  onNavigate: (view: View) => void
  onSettings: () => void
  onOpenPrayerTimes: () => void
}

const MORE_VIEWS: View[] = ['juz', 'tasbih', 'khatmahs', 'khatmah']

export function BottomNav({
  view,
  onNavigate,
  onSettings,
  onOpenPrayerTimes,
}: BottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false)
  const lastTouchAt = useRef(0)
  const moreActive = MORE_VIEWS.includes(view)

  useEffect(() => {
    if (!moreOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [moreOpen])

  // Touch navigation is handled on pointerdown so a tap is never swallowed by
  // scroll momentum or a re-render between touchstart and click.
  const press = (event: ReactPointerEvent<HTMLButtonElement>, action: () => void) => {
    if (event.pointerType === 'mouse') return
    event.preventDefault()
    lastTouchAt.current = Date.now()
    action()
  }

  const click = (action: () => void) => {
    if (Date.now() - lastTouchAt.current < 700) return
    action()
  }

  const active = (id: View) =>
    view === id ||
    (id === 'home' && view === 'feelings') ||
    (id === 'surahs' && view === 'reader')

  const go = (next: View) => {
    onNavigate(next)
    setMoreOpen(false)
  }

  const run = (action: () => void) => {
    action()
    setMoreOpen(false)
  }

  const openSettings = () => {
    onSettings()
    setMoreOpen(false)
  }

  const moreButton = (
    label: string,
    Icon: typeof Layers3,
    action: () => void,
    isActive = false,
    className = 'more-sheet-item',
  ) => (
    <button
      className={`${className} ${isActive ? 'more-sheet-item--active' : ''}`}
      onClick={() => click(action)}
      onPointerDown={(event) => press(event, action)}
      dir="rtl"
      lang="ar"
    >
      <Icon size={19} strokeWidth={1.8} />
      <span>{label}</span>
    </button>
  )

  return (
    <>
      {moreOpen && (
        <button
          className="more-sheet-scrim"
          onClick={() => click(() => setMoreOpen(false))}
          onPointerDown={(event) => press(event, () => setMoreOpen(false))}
          aria-label={ui.nav.closeMenu}
        />
      )}

      {moreOpen && (
        <div className="more-sheet" id="more-menu" role="dialog" aria-modal="true" aria-label={ui.nav.moreMenu}>
          <div className="more-sheet-head">
            <strong>{ui.nav.more}</strong>
            <button
              className="icon-button"
              onClick={() => click(() => setMoreOpen(false))}
              onPointerDown={(event) => press(event, () => setMoreOpen(false))}
              aria-label={ui.nav.closeMenu}
            >
              <X size={18} />
            </button>
          </div>

          <div className="more-sheet-groups">
            <section className="more-sheet-group" aria-labelledby="more-group-read">
              <h3 id="more-group-read">{ui.moreGroups.readExplore}</h3>
              <div className="more-sheet-grid">
                {moreButton(ui.moreGroups.browseAllSurahs, BookOpen, () => go('surahs'), view === 'surahs' || view === 'reader')}
                {moreButton(ui.moreGroups.exploreJuz, Layers3, () => go('juz'), view === 'juz')}
                {moreButton(ui.moreGroups.featuredSurahs, Sparkles, () => go('surahs'))}
              </div>
            </section>

            <section className="more-sheet-group" aria-labelledby="more-group-worship">
              <h3 id="more-group-worship">{ui.moreGroups.worshipCommunity}</h3>
              <button
                className="more-sheet-featured"
                onClick={() => click(() => go('khatmahs'))}
                onPointerDown={(event) => press(event, () => go('khatmahs'))}
                dir="rtl"
                lang="ar"
              >
                <span className="more-sheet-featured-icon"><Users size={22} strokeWidth={1.8} /></span>
                <span className="more-sheet-featured-text">
                  <strong>{ui.moreGroups.sharedKhatmahTitle}</strong>
                  <small>{ui.moreGroups.sharedKhatmahDescription}</small>
                </span>
              </button>
              <div className="more-sheet-grid">
                {moreButton(ui.nav.tasbih, CircleDot, () => go('tasbih'), view === 'tasbih')}
                {moreButton(ui.moreGroups.prayerTimes, Clock3, () => run(onOpenPrayerTimes))}
              </div>
            </section>

            <section className="more-sheet-group" aria-labelledby="more-group-settings">
              <h3 id="more-group-settings">{ui.moreGroups.settingsApp}</h3>
              <div className="more-sheet-grid more-sheet-grid--single">
                {moreButton(ui.nav.settings, Settings2, openSettings)}
              </div>
            </section>
          </div>
        </div>
      )}

      <nav className="bottom-nav" aria-label={ui.nav.main}>
        <button
          className={`bottom-nav-item ${active('home') ? 'bottom-nav-item--active' : ''}`}
          onClick={() => click(() => go('home'))}
          onPointerDown={(event) => press(event, () => go('home'))}
          aria-current={active('home') ? 'page' : undefined}
        >
          <Home size={21} strokeWidth={active('home') ? 2.2 : 1.8} />
          <span>{ui.nav.home}</span>
        </button>
        <button
          className={`bottom-nav-item ${active('surahs') ? 'bottom-nav-item--active' : ''}`}
          onClick={() => click(() => go('surahs'))}
          onPointerDown={(event) => press(event, () => go('surahs'))}
          aria-current={active('surahs') ? 'page' : undefined}
        >
          <BookOpen size={21} strokeWidth={active('surahs') ? 2.2 : 1.8} />
          <span>{ui.nav.quran}</span>
        </button>
        <button
          className={`bottom-nav-item ${active('bookmarks') ? 'bottom-nav-item--active' : ''}`}
          onClick={() => click(() => go('bookmarks'))}
          onPointerDown={(event) => press(event, () => go('bookmarks'))}
          aria-current={active('bookmarks') ? 'page' : undefined}
        >
          <Bookmark size={21} strokeWidth={active('bookmarks') ? 2.2 : 1.8} />
          <span>{ui.nav.bookmarks}</span>
        </button>
        <button
          className={`bottom-nav-item ${moreActive || moreOpen ? 'bottom-nav-item--active' : ''}`}
          onClick={() => click(() => setMoreOpen((open) => !open))}
          onPointerDown={(event) => press(event, () => setMoreOpen((open) => !open))}
          aria-expanded={moreOpen}
          aria-controls="more-menu"
        >
          <Layers3 size={21} strokeWidth={moreActive || moreOpen ? 2.2 : 1.8} />
          <span>{ui.nav.more}</span>
        </button>
      </nav>
    </>
  )
}
