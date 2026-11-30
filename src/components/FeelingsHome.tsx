import { ArrowLeft, Sparkles } from 'lucide-react'
import { FEELINGS, getFeeling } from '../lib/feelings'
import { ui } from '../lib/i18n'
import type { FeelingId } from '../lib/types'
import './feelings.css'
import { FeelingIcon } from './FeelingIcon'

interface FeelingsHomeProps {
  onSelect: (id: FeelingId) => void
  recent: FeelingId[]
}

export function FeelingsHome({ onSelect, recent }: FeelingsHomeProps) {
  const recentFeelings = recent.map(getFeeling).filter((item): item is NonNullable<typeof item> => Boolean(item))

  return (
    <section className="feelings-section" aria-labelledby="feelings-heading">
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
          {String(FEELINGS.length).padStart(2, '0')}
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
              <span className="feeling-card-en" dir="ltr">{feeling.label}</span>
              <small dir="rtl" lang="ar">{feeling.descriptionAr}</small>
            </span>
            <ArrowLeft size={16} className="feeling-card-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  )
}
