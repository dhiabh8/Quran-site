import { Bookmark, Trash2 } from 'lucide-react'
import { formatCount, ui } from '../lib/i18n'
import type { Bookmark as BookmarkType } from '../lib/types'

interface BookmarksProps {
  bookmarks: BookmarkType[]
  onOpen: (surah: number, ayah: number) => void
  onRemove: (key: string) => void
}

export function Bookmarks({ bookmarks, onOpen, onRemove }: BookmarksProps) {
  return (
    <div className="page">
      <div className="page-heading">
        <span className="section-kicker">{ui.pages.bookmarksKicker}</span>
        <h1 dir="rtl" lang="ar">{ui.pages.bookmarksTitle}</h1>
        <p dir="rtl" lang="ar">{ui.pages.bookmarksDescription}</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="empty-state empty-state--large">
          <Bookmark size={32} />
          <h3 dir="rtl" lang="ar">{ui.pages.bookmarksEmpty}</h3>
          <p dir="rtl" lang="ar">{ui.pages.bookmarksEmptyBody}</p>
        </div>
      ) : (
        <div className="bookmark-list">
          {bookmarks.map((item) => (
            <article className="bookmark-card" key={item.key}>
              <button className="bookmark-main" onClick={() => onOpen(item.surah, item.ayah)}>
                <div className="bookmark-meta">
                  <span className="bookmark-surah" dir="ltr">{item.surahName}</span>
                  <span className="bookmark-ayah">
                    {ui.pages.ayah} <b dir="ltr">{formatCount(item.ayah)}</b>
                  </span>
                </div>
                <p className="bookmark-arabic" dir="rtl">{item.arabic}</p>
                <p className="bookmark-translation" dir="ltr">{item.translation}</p>
              </button>
              <button
                className="icon-button bookmark-remove"
                onClick={() => onRemove(item.key)}
                aria-label={ui.pages.removeBookmark}
                title={ui.pages.removeBookmark}
              >
                <Trash2 size={17} />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
