import { ArrowLeft, Sparkles } from 'lucide-react'
import { FEELINGS, getFeeling } from '../lib/feelings'
import { formatCount, ui } from '../lib/i18n'
import type { FeelingId } from '../lib/types'
import './feelings.css'
import { FeelingIcon } from './FeelingIcon'

/** Compact Arabic-first mood chips use emojis; the full pages keep line icons. */
const FEELING_EMOJIS: Record<FeelingId, string> = {
  sad: '😔',
  anxious: '😟',
  grateful: '🙏',
  lost: '🧭',
  hopeful: '🌅',
  peace: '🕊️',
  afraid: '😨',
  lonely: '💔',
  overwhelmed: '🌊',
  repentant: '🤲',
}

interface FeelingsHomeProps {
  onSelect: (id: FeelingId) => void
  recent: FeelingId[]
  onViewAll?: () => void
  compact?: boolean
}

export function FeelingsHome({ onSelect, recent, onViewAll, compact = false }: FeelingsHomeProps) {
  const recentFeelings = recent.map(getFeeling).filter((item): item is NonNullable<typeof item> => Boolean(item))

  if (compact) {
    return (
      <section className="feelings-section feelings-section--compact" aria-labelledby="feelings-heading">
        <div className="feelings-compact-head">
          <h2 id="feelings-heading" dir="rtl" lang="ar">{ui.feelings.heading}</h2>
          {onViewAll && (
            <button className="text-button feelings-view-all" onClick={onViewAll} dir="rtl" lang="ar">
              {ui.home.viewAll} <ArrowLeft size={15} />
            </button>
          )}
        </div>
        <div className="feelings-chip-row" role="group" aria-label={ui.feelings.aria}>
          {FEELINGS.map((feeling) => (
            <button
              key={feeling.id}
              className="feeling-chip"
              onClick={() => onSelect(feeling.id)}
              aria-label={feeling.arabic}
              dir="rtl"
              lang="ar"
            >
              <span className="feeling-chip-emoji" aria-hidden="true">{FEELING_EMOJIS[feeling.id]}</span>
              <strong>{feeling.arabic}</strong>
            </button>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="feelings-section feelings-section--full" aria-labelledby="feelings-heading">
      <div className="feelings-intro">
        <div>
          <span className="section-kicker">
            <Sparkles size={13} /> {ui.feelings.kicker}
          </span>
          <h2 id="feelings-heading" dir="rtl" lang="ar">
            {ui.feelings.heading}
          </h2>
          <p className="feelings-intro-subtitle" dir="rtl" lang="ar">
            {ui.feelings.subtitle}
          </p>
          <p className="feelings-intro-note" dir="rtl" lang="ar">
            {ui.feelings.note}
          </p>
        </div>
        <span className="feelings-intro-count" aria-hidden="true">
          {formatCount(FEELINGS.length)}
        </span>
      </div>

      {recentFeelings.length > 0 && (
        <div className="feelings-recent" dir="rtl">
          <span>{ui.feelings.recent}</span>
          {recentFeelings.map((feeling) => (
            <button key={feeling.id} onClick={() => onSelect(feeling.id)} className="feelings-recent-chip" dir="rtl" lang="ar">
              {feeling.arabic}
            </button>
          ))}
        </div>
      )}

      <div className="feelings-grid">
        {FEELINGS.map((feeling) => (
          <button
            key={feeling.id}
            className="feeling-card"
            onClick={() => onSelect(feeling.id)}
            aria-label={`${feeling.arabic} — ${feeling.descriptionAr}`}
          >
            <span className="feeling-card-icon">
              <FeelingIcon id={feeling.id} />
            </span>
            <span className="feeling-card-text">
              <strong dir="rtl" lang="ar">{feeling.arabic}</strong>
              <small dir="rtl" lang="ar">{feeling.descriptionAr}</small>
            </span>
            <ArrowLeft size={16} className="feeling-card-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  )
}
