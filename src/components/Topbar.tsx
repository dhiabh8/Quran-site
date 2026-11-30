import { ChevronRight, Menu, Search, SlidersHorizontal } from 'lucide-react'
import { ui } from '../lib/i18n'
import type { View } from '../lib/types'

interface TopbarProps {
  view: View
  title: string
  onBack: () => void
  onSearch: () => void
  onSettings: () => void
  onMenu: () => void
  backLabel?: string
}

export function Topbar({ view, title, onBack, onSearch, onSettings, onMenu, backLabel }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" onClick={onMenu} aria-label={ui.nav.openMenu}>
          <Menu size={20} />
        </button>
        {view === 'reader' || view === 'khatmah' ? (
          <button className="back-button" onClick={onBack} aria-label={ui.topbar.back}>
            <span>{backLabel ?? ui.topbar.allSurahs}</span>
            <ChevronRight size={18} />
          </button>
        ) : (
          <div className="topbar-title">{title}</div>
        )}
      </div>

      <div className="topbar-actions">
        <button className="search-trigger" onClick={onSearch}>
          <Search size={17} />
          <span>{ui.topbar.search}</span>
          <kbd>{ui.topbar.searchShortcut}</kbd>
        </button>
        <button className="icon-button" onClick={onSettings} aria-label={ui.topbar.openSettings}>
          <SlidersHorizontal size={19} />
        </button>
      </div>
    </header>
  )
}
