import { ArrowLeft, Bookmark, CircleDot, Layers3, Play, Search, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatCount, ui } from '../lib/i18n'
import type { ReadingProgressState } from '../lib/readingProgress'
import type { LastRead, SurahSummary, View } from '../lib/types'
import { ContinueReadingCard } from './ContinueReadingCard'
import { DailyStreakCard } from './DailyStreakCard'
import { InstallAppCard } from './InstallAppCard'
import { PrayerTimesCard } from './PrayerTimesCard'
import { ReadingProgressCard } from './ReadingProgressCard'
import { SurahCard } from './SurahCard'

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

const FEATURED = [1, 2, 36, 55, 67, 112]

export function Home({
  surahs,
  loading,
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
  const featured = FEATURED.map((n) => surahs.find((s) => s.number === n)).filter(
    (s): s is SurahSummary => Boolean(s),
  )
  const lastSurah = lastRead ? surahs.find((s) => s.number === lastRead.surah) : null
  const lastSurahName = lastSurah?.name.replace('سُورَةُ ', '') || lastRead?.surahName || ''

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
            <button className="primary-button" onClick={onSearch}>
              <Search size={17} />
              {ui.home.search}
            </button>
            <button className="ghost-button" onClick={() => onNavigate('surahs')}>
              {ui.home.browseSurahs}
              <ArrowLeft size={17} />
            </button>
          </div>
        </div>

        <div className="hero-stats" aria-label={ui.home.statsLabel}>
          <div>
            <strong>{formatCount(114)}</strong>
            <span>{ui.home.surahs}</span>
          </div>
          <div>
            <strong>{formatCount(30)}</strong>
            <span>{ui.home.juz}</span>
          </div>
          <div>
            <strong>{formatCount(6236)}</strong>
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
          <button className="quick-card" onClick={() => onOpenSurah(lastRead?.surah || 1, lastRead?.ayah)}>
            <span className="quick-icon quick-icon--green"><Play size={18} fill="currentColor" /></span>
            <span className="quick-card-text">
              <strong dir="rtl" lang="ar">{lastSurahName || 'سُورَةُ الفَاتِحَةِ'}</strong>
              <small dir="rtl" lang="ar">
                {lastRead
                  ? `${ui.continue.ayah} ${formatCount(lastRead.ayah)} · ${ui.continue.action}`
                  : ui.continue.start}
              </small>
            </span>
            <ArrowLeft size={17} className="quick-arrow" />
          </button>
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

        <section className="section">
          <div className="section-head">
            <div>
              <span className="section-kicker">{ui.home.popular}</span>
              <h2 dir="rtl" lang="ar">{ui.home.featured}</h2>
            </div>
            <button className="text-button" onClick={() => onNavigate('surahs')}>
              {ui.home.viewAll} <ArrowLeft size={16} />
            </button>
          </div>
          <div className="surah-grid">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SurahCard key={i} skeleton />)
              : featured.map((surah) => (
                <SurahCard key={surah.number} surah={surah} onClick={() => onOpenSurah(surah.number)} />
              ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <span className="section-kicker">{ui.home.exploreKicker}</span>
              <h2 dir="rtl" lang="ar">{ui.home.browseTitle}</h2>
            </div>
            <button className="text-button" onClick={() => onNavigate('surahs')}>
              {ui.home.allSurahs} <ArrowLeft size={16} />
            </button>
          </div>
          <div className="surah-grid">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SurahCard key={i} skeleton />)
              : surahs.slice(0, 6).map((surah) => (
                <SurahCard key={surah.number} surah={surah} onClick={() => onOpenSurah(surah.number)} />
              ))}
          </div>
        </section>
      </section>

      <InstallAppCard onToast={onToast} />
    </div>
  )
}
