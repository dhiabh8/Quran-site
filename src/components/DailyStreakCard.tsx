import { ArrowLeft, Check, Flame, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { formatCount, ui } from '../lib/i18n'
import {
  calculateStreak,
  getLocalDateKey,
  type ReadingProgressState,
} from '../lib/readingProgress'

interface DailyStreakCardProps {
  progress: ReadingProgressState
  onContinue: () => void
  onOpenPersonalKhatmah: () => void
}

const WEEK_LABELS = [
  ui.streak.sunday,
  ui.streak.monday,
  ui.streak.tuesday,
  ui.streak.wednesday,
  ui.streak.thursday,
  ui.streak.friday,
  ui.streak.saturday,
]

export function DailyStreakCard({ progress, onContinue, onOpenPersonalKhatmah }: DailyStreakCardProps) {
  const streak = useMemo(() => calculateStreak(progress.activityByDate), [progress.activityByDate])
  const todayKey = getLocalDateKey()
  const readToday = Boolean(progress.activityByDate[todayKey])
  const daysRead = Object.keys(progress.activityByDate).length

  const week = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      const key = getLocalDateKey(date)
      return {
        key,
        active: Boolean(progress.activityByDate[key]),
        label: WEEK_LABELS[date.getDay()],
      }
    })
  }, [progress.activityByDate])

  return (
    <section className="daily-streak-card" aria-labelledby="streak-heading">
      <div className="daily-streak-head">
        <div>
          <span className="section-kicker">
            <Flame size={13} /> {ui.streak.kicker}
          </span>
          <h2 id="streak-heading">{ui.streak.title}</h2>
          <p className="daily-streak-subtitle">
            {readToday ? ui.streak.readToday : ui.streak.noRead}
          </p>
        </div>
        <div className="daily-streak-actions">
          <button className="text-button" onClick={onOpenPersonalKhatmah} dir="rtl" lang="ar">
            {ui.home.personalKhatmah}
          </button>
          <button className="text-button" onClick={onContinue}>
            {ui.streak.action}
            <ArrowLeft size={16} />
          </button>
        </div>
      </div>

      <div className="streak-stats">
        <div className="streak-stat streak-stat--primary">
          <div className="streak-stat-icon"><Flame size={18} /></div>
          <div>
            <strong>{formatCount(streak.current)}</strong>
            <span>{ui.streak.current}</span>
          </div>
        </div>
        <div className="streak-stat">
          <div className="streak-stat-icon"><Trophy size={18} /></div>
          <div>
            <strong>{formatCount(streak.best)}</strong>
            <span>{ui.streak.best}</span>
          </div>
        </div>
        <div className="streak-stat">
          <div className="streak-stat-icon"><Check size={18} /></div>
          <div>
            <strong>{formatCount(daysRead)}</strong>
            <span>{ui.streak.daysRead}</span>
          </div>
        </div>
      </div>

      <div className="streak-week" aria-label={ui.streak.weekLabel}>
        {week.map((day) => (
          <span
            key={day.key}
            className={`streak-day ${day.active ? 'streak-day--active' : ''}`}
            title={day.label}
            aria-label={`${day.label}: ${day.active ? ui.streak.daysRead : '—'}`}
          >
            <i aria-hidden="true" />
            <small>{day.label}</small>
          </span>
        ))}
      </div>
    </section>
  )
}
