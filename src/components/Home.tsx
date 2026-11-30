import { ArrowLeft, Bookmark, CircleDot, Layers3, Search, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatCount, ui } from '../lib/i18n'
import type { ReadingProgressState } from '../lib/readingProgress'
import type { LastRead, SurahSummary, View } from '../lib/types'
import { ContinueReadingCard } from './ContinueReadingCard'
import { DailyStreakCard } from './DailyStreakCard'
import { InstallAppCard } from './InstallAppCard'
import { PrayerTimesCard } from './PrayerTimesCard'
import { ReadingProgressCard } from './ReadingProgressCard'

interface HomeProps {
  surahs: SurahSummary[]
  loading: boolean
  lastRead: LastRead | null
  bookmarksCount: number
  onOpenSurah: (number: number, ayah?: number) => void
  onNavigate: (view: View) => void
  onSearch: () => void
  onToast: (message: string) => void
  readingProgress: ReadingProgressState
  onStartKhatmah: (targetDays: number) => void
  onCompleteKhatmah: () => void
  onAbandonKhatmah: () => void
  feelings?: ReactNode
  khatmah?: ReactNode
}

export function Home({
  surahs,
  lastRead,
  bookmarksCount,
  onOpenSurah,
  onNavigate,
  onSearch,
  onToast,
  readingProgress,
  onStartKhatmah,
  onCompleteKhatmah,
  onAbandonKhatmah,
  feelings,
  khatmah,
}: HomeProps) {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-pattern" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={15} />
            <span>{ui.home.eyebrow}</span>
          </div>
          <p className="hero-bismillah" dir="rtl" lang="ar">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
          <h1 dir="rtl" lang="ar">{ui.home.title}</h1>
          <p className="hero-description" dir="rtl" lang="ar">
            {ui.home.description}
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={onSearch} dir="rtl" lang="ar">
              <Search size={17} />
              {ui.home.search}
            </button>
            <button className="ghost-button" onClick={() => onNavigate('surahs')} dir="rtl" lang="ar">
              {ui.home.browseSurahs}
              <ArrowLeft size={17} />
            </button>
          </div>
        </div>

        <div className="hero-stats" aria-label={ui.home.statsLabel}>
          <div>
            <strong dir="ltr">{formatCount(surahs.length || 114)}</strong>
            <span>{ui.home.surahs}</span>
          </div>
          <div>
            <strong dir="ltr">{formatCount(30)}</strong>
            <span>{ui.home.juz}</span>
          </div>
          <div>
            <strong dir="ltr">{formatCount(6236)}</strong>
            <span>{ui.home.ayahs}</span>
          </div>
        </div>
      </section>

      <ContinueReadingCard
        lastRead={lastRead}
        surahs={surahs}
        onContinue={() => onOpenSurah(lastRead?.surah || 1, lastRead?.ayah)}
        onStart={() => onOpenSurah(1)}
        onSearch={onSearch}
      />

      {feelings}

      <PrayerTimesCard />

      <DailyStreakCard
        progress={readingProgress}
        onContinue={() => onOpenSurah(lastRead?.surah || 1, lastRead?.ayah)}
      />

      <section className="explore-section" aria-labelledby="explore-heading">
        <div className="section-head">
          <div>
            <span className="section-kicker">{ui.home.exploreKicker}</span>
            <h2 id="explore-heading" dir="rtl" lang="ar">{ui.home.exploreTitle}</h2>
            <p className="explore-description" dir="rtl" lang="ar">{ui.home.exploreDescription}</p>
          </div>
        </div>

        <div className="quick-grid">
          <button className="quick-card" onClick={() => onNavigate('juz')}>
            <span className="quick-icon quick-icon--gold"><Layers3 size={18} /></span>
            <span className="quick-card-text">
              <strong>{ui.home.quickJuz}</strong>
              <small>{ui.home.quickJuzMeta}</small>
            </span>
            <ArrowLeft size={17} className="quick-arrow" />
          </button>
          <button className="quick-card" onClick={() => onNavigate('bookmarks')}>
            <span className="quick-icon quick-icon--blue"><Bookmark size={18} /></span>
            <span className="quick-card-text">
              <strong>{ui.home.quickBookmarks}</strong>
              <small>
                {formatCount(bookmarksCount)} {ui.pages.ayah}
              </small>
            </span>
            <ArrowLeft size={17} className="quick-arrow" />
          </button>
          <button className="quick-card" onClick={() => onNavigate('tasbih')}>
            <span className="quick-icon quick-icon--gold"><CircleDot size={18} /></span>
            <span className="quick-card-text">
              <strong>{ui.home.quickTasbih}</strong>
              <small>{ui.home.quickTasbihMeta}</small>
            </span>
            <ArrowLeft size={17} className="quick-arrow" />
          </button>
        </div>

        <div className="explore-personal-khatmah">
          <ReadingProgressCard
            progress={readingProgress}
            onStartKhatmah={onStartKhatmah}
            onCompleteKhatmah={onCompleteKhatmah}
            onAbandonKhatmah={onAbandonKhatmah}
            onContinue={() => onOpenSurah(lastRead?.surah || 1, lastRead?.ayah)}
          />
        </div>

        {khatmah}

        <div className="explore-browse">
          <button className="primary-button" onClick={() => onNavigate('surahs')} dir="rtl" lang="ar">
            {ui.home.browseAllSurahs}
            <ArrowLeft size={17} />
          </button>
        </div>
      </section>

      <InstallAppCard onToast={onToast} />
    </div>
  )
}
