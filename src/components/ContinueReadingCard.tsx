import { ArrowLeft, BookOpen, BookOpenCheck, Search } from 'lucide-react'
import { formatCount, ui } from '../lib/i18n'
import type { LastRead, SurahSummary } from '../lib/types'

interface ContinueReadingCardProps {
  lastRead: LastRead | null
  surahs: SurahSummary[]
  onContinue: () => void
  onStart: () => void
  onSearch: () => void
}

export function ContinueReadingCard({
  lastRead,
  surahs,
  onContinue,
  onStart,
  onSearch,
}: ContinueReadingCardProps) {
  const surah = lastRead ? surahs.find((item) => item.number === lastRead.surah) : null
  const arabicName = surah?.name.replace('سُورَةُ ', '') || lastRead?.surahName || ''

  return (
    <section className="continue-reading-card" aria-labelledby="continue-heading">
      <div className="continue-reading-copy">
        <span className="section-kicker">
          <BookOpenCheck size={13} /> {ui.continue.kicker}
        </span>
        <h2 id="continue-heading">{ui.continue.title}</h2>

        {lastRead ? (
          <>
            <span className="continue-reading-label">{ui.continue.lastRead}</span>
            <p className="continue-reading-surah" dir="rtl" lang="ar">
              {arabicName}
            </p>
            <p className="continue-reading-meta">
              <span>{ui.continue.ayah}</span>
              <b dir="ltr">{formatCount(lastRead.ayah)}</b>
            </p>
          </>
        ) : (
          <>
            <h3>{ui.continue.emptyTitle}</h3>
            <p className="continue-reading-empty">{ui.continue.emptyBody}</p>
          </>
        )}
      </div>

      <div className="continue-reading-actions">
        {lastRead ? (
          <button className="primary-button" onClick={onContinue}>
            {ui.continue.action}
            <ArrowLeft size={17} />
          </button>
        ) : (
          <>
            <button className="primary-button" onClick={onStart}>
              <BookOpen size={17} />
              {ui.continue.start}
            </button>
            <button className="ghost-button" onClick={onSearch}>
              <Search size={16} />
              {ui.continue.search}
            </button>
          </>
        )}
      </div>
    </section>
  )
}
