import { ArrowUpLeft } from 'lucide-react'
import { formatCount, ui } from '../lib/i18n'
import type { SurahSummary } from '../lib/types'

interface SurahCardProps {
  surah?: SurahSummary
  onClick?: () => void
  skeleton?: boolean
}

export function SurahCard({ surah, onClick, skeleton }: SurahCardProps) {
  if (skeleton || !surah) {
    return <div className="surah-card surah-card--skeleton"><div className="skeleton-line w40" /><div className="skeleton-line w70" /><div className="skeleton-line w50" /></div>
  }

  return (
    <button className="surah-card" onClick={onClick}>
      <div className="surah-card-top">
        <span className="surah-number" dir="ltr">{formatCount(surah.number)}</span>
        <span className="revelation-pill">
          {surah.revelationType === 'Meccan' ? ui.pages.meccan : ui.pages.medinan}
        </span>
      </div>
      <div className="surah-arabic" dir="rtl" lang="ar">
        {surah.name.replace('سُورَةُ ', '')}
      </div>
      <div className="surah-card-name" dir="ltr">{surah.englishName}</div>
      <div className="surah-card-translation" dir="ltr">{surah.englishNameTranslation}</div>
      <div className="surah-card-footer">
        <span>
          {formatCount(surah.numberOfAyahs)} {ui.pages.ayah}
        </span>
        <ArrowUpLeft size={16} />
      </div>
    </button>
  )
}
