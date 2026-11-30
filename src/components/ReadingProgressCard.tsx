import { BookOpenCheck, Check, RotateCcw, Target, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatCount, ui } from '../lib/i18n'
import {
  calculateStreak,
  getLocalDateKey,
  hasReadToday,
  type ReadingProgressState,
} from '../lib/readingProgress'

interface ReadingProgressCardProps {
  progress: ReadingProgressState
  onStartKhatmah: (targetDays: number) => void
  onCompleteKhatmah: () => void
  onAbandonKhatmah: () => void
  onContinue: () => void
}

const TARGET_PRESETS = [7, 15, 30, 60]

export function ReadingProgressCard({
  progress,
  onStartKhatmah,
  onCompleteKhatmah,
  onAbandonKhatmah,
  onContinue,
}: ReadingProgressCardProps) {
  const [targetDays, setTargetDays] = useState(30)
  const todayKey = getLocalDateKey()
  const streak = useMemo(() => calculateStreak(progress.activityByDate), [progress.activityByDate])
  const readToday = useMemo(() => hasReadToday(progress.activityByDate), [progress.activityByDate])
  const activePlan = progress.khatmah.activePlan
  const completedCount = progress.khatmah.completed.length

  const planDaysElapsed = useMemo(() => {
    if (!activePlan) return 0
    const start = activePlan.startDate
    const [y, m, d] = start.split('-').map(Number)
    const startUtc = Date.UTC(y, m - 1, d)
    const [ny, nm, nd] = todayKey.split('-').map(Number)
    const nowUtc = Date.UTC(ny, nm - 1, nd)
    return Math.max(1, Math.floor((nowUtc - startUtc) / 86_400_000) + 1)
  }, [activePlan, todayKey])

  const planPercent = activePlan ? Math.min(100, Math.round((planDaysElapsed / activePlan.targetDays) * 100)) : 0
  const activeSurah = activePlan
    ? progress.activityByDate[todayKey]?.surahName || activePlan.currentSurahName
    : ''

  return (
    <section className="reading-progress-card" aria-label={ui.khatmah.title}>
      <div className="reading-progress-head">
        <div>
          <span className="section-kicker">
            <Target size={13} /> {ui.khatmah.kicker}
          </span>
          <h2 dir="rtl" lang="ar">{ui.khatmah.title}</h2>
          <p className="reading-progress-subtitle" dir="rtl" lang="ar">
            {ui.khatmah.subtitle}
          </p>
        </div>
        <button className="text-button" onClick={onContinue}>
          <BookOpenCheck size={16} /> {ui.streak.action}
        </button>
      </div>

      <div className="reading-progress-grid">
        <div className="reading-stat">
          <div className="reading-stat-icon reading-stat-icon--gold"><Trophy size={18} /></div>
          <div>
            <strong>{formatCount(streak.current)}</strong>
            <span>{ui.streak.current}</span>
          </div>
        </div>
        <div className="reading-stat">
          <div className="reading-stat-icon"><Check size={18} /></div>
          <div>
            <strong>{formatCount(completedCount)}</strong>
            <span>{ui.home.personalKhatmah}</span>
          </div>
        </div>
        <div className="reading-stat reading-stat--muted">
          <div className="reading-stat-icon reading-stat-icon--blue"><BookOpenCheck size={18} /></div>
          <div>
            <strong>{readToday ? formatCount(1) : formatCount(0)}</strong>
            <span>{ui.streak.daysRead}</span>
          </div>
        </div>
      </div>

      <div className="khatmah-panel">
        {activePlan ? (
          <>
            <div className="khatmah-panel-head">
              <div>
                <strong dir="rtl" lang="ar">{ui.khatmah.active}</strong>
                <p dir="rtl" lang="ar">
                  {ui.khatmah.day} {formatCount(Math.min(planDaysElapsed, activePlan.targetDays))} / {formatCount(activePlan.targetDays)}
                  {' · '}
                  {ui.khatmah.started} <span dir="ltr">{activePlan.startDate}</span>
                </p>
              </div>
              <span className="khatmah-percent">{formatCount(planPercent)}%</span>
            </div>
            <div
              className="khatmah-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={activePlan.targetDays}
              aria-valuenow={Math.min(planDaysElapsed, activePlan.targetDays)}
            >
              <div className="khatmah-progress-fill" style={{ width: `${planPercent}%` }} />
            </div>
            <p className="khatmah-current" dir="rtl" lang="ar">
              {ui.khatmah.position}: <b>{activeSurah}</b> · {ui.pages.ayah} {formatCount(activePlan.currentAyah)}
            </p>
            <div className="khatmah-actions">
              <button className="khatmah-action-primary" onClick={onCompleteKhatmah}>
                <Check size={15} /> {ui.khatmah.complete}
              </button>
              <button className="khatmah-action-secondary" onClick={onAbandonKhatmah}>
                <RotateCcw size={14} /> {ui.khatmah.reset}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="khatmah-panel-head">
              <div>
                <strong dir="rtl" lang="ar">{ui.khatmah.startTitle}</strong>
                <p dir="rtl" lang="ar">{ui.khatmah.startBody}</p>
              </div>
            </div>
            <div className="khatmah-targets" role="group" aria-label={ui.khatmah.targets}>
              {TARGET_PRESETS.map((days) => (
                <button
                  key={days}
                  className={`khatmah-target ${targetDays === days ? 'khatmah-target--active' : ''}`}
                  onClick={() => setTargetDays(days)}
                >
                  {formatCount(days)} {ui.khatmah.day}
                </button>
              ))}
            </div>
            <label className="khatmah-custom-target">
              <span>{ui.khatmah.custom}</span>
              <input
                type="number"
                min={1}
                max={3650}
                value={targetDays}
                onChange={(e) => setTargetDays(Math.max(1, Math.min(3650, Number(e.target.value) || 1)))}
              />
            </label>
            <div className="khatmah-actions">
              <button className="khatmah-action-primary" onClick={() => onStartKhatmah(targetDays)}>
                <Check size={15} /> {ui.khatmah.start}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
