import { ArrowLeft, Search, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatCount, ui } from '../lib/i18n'
import type { ReadingProgressState } from '../lib/readingProgress'
import type { LastRead, SurahSummary, View } from '../lib/types'
import { ContinueReadingCard } from './ContinueReadingCard'
import { DailyStreakCard } from './DailyStreakCard'
import { InstallAppCard } from './InstallAppCard'
import { PrayerTimesCard } from './PrayerTimesCard'

interface HomeProps {
  surahs: SurahSummary[]
  loading: boolean
  lastRead: LastRead | null
  onOpenSurah: (number: number, ayah?: number) => void
  onNavigate: (view: View) => void
  onSearch: () => void
  onToast: (message: string) => void
  readingProgress: ReadingProgressState
  onOpenPersonalKhatmah: () => void
  feelings?: ReactNode
}

export function Home({
  surahs,
  lastRead,
  onOpenSurah,
  onNavigate,
  onSearch,
  onToast,
  readingProgress,
  onOpenPersonalKhatmah,
  feelings,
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
        onOpenPersonalKhatmah={onOpenPersonalKhatmah}
      />

      <InstallAppCard onToast={onToast} />
    </div>
  )
}
