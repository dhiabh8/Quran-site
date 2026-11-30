import { ArrowLeft, Layers3, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchJuz } from '../lib/api'
import { formatCount, ui } from '../lib/i18n'
import type { JuzInfo } from '../lib/types'

interface JuzProps {
  onOpenJuz: (surah: number, ayah: number) => void
}

function ArabicSurahName(juz: JuzInfo, first: boolean) {
  const surah = first ? juz.firstSurah : juz.lastSurah
  return surah.name.replace('سُورَةُ ', '')
}

export function Juz({ onOpenJuz }: JuzProps) {
  const [juzList, setJuzList] = useState<JuzInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all(Array.from({ length: 30 }, (_, index) => fetchJuz(index + 1)))
      .then((result) => {
        if (active) setJuzList(result)
      })
      .catch(() => {
        if (active) setError(ui.pages.juzErrorBody)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page">
      <div className="page-heading">
        <span className="section-kicker">{ui.pages.juzKicker}</span>
        <h1 dir="rtl" lang="ar">{ui.pages.juzTitle}</h1>
        <p dir="rtl" lang="ar">{ui.pages.juzDescription}</p>
      </div>

      {loading ? (
        <div className="juz-loading">
          <LoaderCircle className="spin" size={28} />
          <span dir="rtl" lang="ar">{ui.pages.juzLoading}</span>
        </div>
      ) : error ? (
        <div className="empty-state">
          <Layers3 size={28} />
          <h3 dir="rtl" lang="ar">{ui.pages.juzError}</h3>
          <p dir="rtl" lang="ar">{error}</p>
        </div>
      ) : (
        <div className="juz-grid">
          {juzList.map((juz) => (
            <button
              key={juz.number}
              className="juz-card"
              onClick={() => onOpenJuz(juz.firstSurah.number, juz.firstAyah)}
            >
              <div className="juz-card-head">
                <span className="juz-number" dir="ltr">{String(juz.number).padStart(2, '0')}</span>
                <span className="juz-label">{ui.pages.juzLabel}</span>
              </div>
              <div className="juz-range" dir="rtl" lang="ar">
                <strong>{ArabicSurahName(juz, true)}</strong>
                <span>
                  {juz.firstAyah === juz.lastAyah && juz.firstSurah.number === juz.lastSurah.number
                    ? `${ui.pages.ayah} ${formatCount(juz.firstAyah)}`
                    : `${formatCount(juz.firstAyah)} ← ${ArabicSurahName(juz, false)} ${formatCount(juz.lastAyah)}`}
                </span>
              </div>
              <div className="juz-card-foot">
                <span>
                  {formatCount(juz.ayahCount)} {ui.pages.ayah}
                </span>
                <ArrowLeft size={16} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
