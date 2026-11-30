import { Search, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { filterSurahs } from '../lib/api'
import { formatCount, ui } from '../lib/i18n'
import type { SurahSummary } from '../lib/types'
import { SurahCard } from './SurahCard'

interface SurahsProps {
  surahs: SurahSummary[]
  loading: boolean
  onOpenSurah: (number: number) => void
}

type RevelationFilter = 'all' | 'Meccan' | 'Medinan'

const FILTERS: Array<{ id: RevelationFilter; label: string }> = [
  { id: 'all', label: ui.pages.all },
  { id: 'Meccan', label: ui.pages.meccan },
  { id: 'Medinan', label: ui.pages.medinan },
]

export function Surahs({ surahs, loading, onOpenSurah }: SurahsProps) {
  const [query, setQuery] = useState('')
  const [revelation, setRevelation] = useState<RevelationFilter>('all')
  const [alphabetical, setAlphabetical] = useState(false)

  const filtered = useMemo(() => {
    const result = filterSurahs(surahs, query).filter(
      (surah) => revelation === 'all' || surah.revelationType === revelation,
    )
    return alphabetical
      ? [...result].sort((a, b) => a.englishName.localeCompare(b.englishName))
      : result
  }, [surahs, query, revelation, alphabetical])

  return (
    <div className="page">
      <div className="page-heading">
        <span className="section-kicker">{ui.pages.surahsKicker}</span>
        <h1 dir="rtl" lang="ar">{ui.pages.surahsTitle}</h1>
        <p dir="rtl" lang="ar">{ui.pages.surahsDescription}</p>
      </div>

      <div className="filter-bar">
        <label className="filter-search">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={ui.pages.surahSearch}
            dir="auto"
          />
        </label>
        <div className="filter-chips" role="group" aria-label={ui.pages.revelationFilter}>
          {FILTERS.map((option) => (
            <button
              key={option.id}
              className={`chip ${revelation === option.id ? 'chip--active' : ''}`}
              onClick={() => setRevelation(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button
          className={`sort-button ${alphabetical ? 'sort-button--active' : ''}`}
          onClick={() => setAlphabetical((value) => !value)}
          title={ui.pages.alphabetical}
        >
          <SlidersHorizontal size={16} />
          {alphabetical ? ui.pages.alphabetical : ui.pages.revelationOrder}
        </button>
      </div>

      <div className="result-count">
        {loading
          ? ui.pages.loadingSurahs
          : `${formatCount(filtered.length)} ${ui.pages.surahCount}`}
      </div>

      {loading ? (
        <div className="surah-grid">
          {Array.from({ length: 12 }).map((_, index) => <SurahCard key={index} skeleton />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="surah-grid">
          {filtered.map((surah) => (
            <SurahCard key={surah.number} surah={surah} onClick={() => onOpenSurah(surah.number)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={28} />
          <h3 dir="rtl" lang="ar">{ui.pages.noSurahs}</h3>
          <p dir="rtl" lang="ar">{ui.pages.noSurahsBody}</p>
        </div>
      )}
    </div>
  )
}
