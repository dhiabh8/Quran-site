import { Bookmark, BookOpen, CircleDot, Home, Layers3, Settings2, Users, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ui } from '../lib/i18n'
import type { View } from '../lib/types'

interface BottomNavProps {
  view: View
  onNavigate: (view: View) => void
  onSettings: () => void
}

const MORE_ITEMS: Array<{ id: View; label: string; icon: typeof Layers3 }> = [
  { id: 'juz', label: ui.nav.juz, icon: Layers3 },
  { id: 'tasbih', label: ui.nav.tasbih, icon: CircleDot },
  { id: 'khatmahs', label: ui.nav.sharedKhatmah, icon: Users },
]

const MORE_VIEWS: View[] = ['juz', 'tasbih', 'khatmahs', 'khatmah']

export function BottomNav({ view, onNavigate, onSettings }: BottomNavProps) {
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

  const openSettings = () => {
    onSettings()
    setMoreOpen(false)
  }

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
          <div className="more-sheet-list">
            {MORE_ITEMS.map((item) => {
              const Icon = item.icon
              const action = () => go(item.id)
              return (
                <button
                  key={item.id}
                  className={`more-sheet-item ${view === item.id || (item.id === 'khatmahs' && view === 'khatmah') ? 'more-sheet-item--active' : ''}`}
                  onClick={() => click(action)}
                  onPointerDown={(event) => press(event, action)}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </button>
              )
            })}
            <button
              className="more-sheet-item"
              onClick={() => click(openSettings)}
              onPointerDown={(event) => press(event, openSettings)}
            >
              <Settings2 size={20} strokeWidth={1.8} />
              <span>{ui.nav.settings}</span>
            </button>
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
