import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import type { CSSProperties } from 'react'
import { RECITERS } from '../lib/api'
import { formatCount, ui } from '../lib/i18n'

interface AudioBarProps {
  surahName: string
  ayah: number
  isPlaying: boolean
  currentTime: number
  duration: number
  reciter: string
  hasPrevious: boolean
  hasNext: boolean
  onToggle: () => void
  onPrevious: () => void
  onNext: () => void
  onSeek: (time: number) => void
  onClose: () => void
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function AudioBar({
  surahName,
  ayah,
  isPlaying,
  currentTime,
  duration,
  reciter,
  hasPrevious,
  hasNext,
  onToggle,
  onPrevious,
  onNext,
  onSeek,
  onClose,
}: AudioBarProps) {
  const reciterItem = RECITERS.find((item) => item.id === reciter)
  const reciterName = reciterItem?.native ?? ui.audio.recitation
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="audio-bar" role="region" aria-label={ui.audio.player}>
      <div className="audio-bar-progress">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => onSeek(Number(event.target.value))}
          style={{ '--progress': `${progress}%` } as CSSProperties}
          aria-label={ui.audio.seek}
          dir="ltr"
        />
      </div>
      <div className="audio-bar-inner">
        <div className="audio-info">
          <div className="audio-wave" aria-hidden="true"><i /><i /><i /><i /></div>
          <div>
            <strong dir="rtl">{surahName} · {ui.audio.ayah} {formatCount(ayah)}</strong>
            <span dir="rtl">{reciterName}</span>
          </div>
        </div>

        <div className="audio-controls">
          <button onClick={onPrevious} disabled={!hasPrevious} aria-label={ui.audio.previous}>
            <ChevronRight size={20} />
          </button>
          <button className="audio-play" onClick={onToggle} aria-label={isPlaying ? ui.audio.pause : ui.audio.play}>
            {isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
          </button>
          <button onClick={onNext} disabled={!hasNext} aria-label={ui.audio.next}>
            <ChevronLeft size={20} />
          </button>
        </div>

        <div className="audio-time" dir="ltr">
          <span>{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(duration)}</span>
          <button className="icon-button" onClick={onClose} aria-label={ui.audio.close}>
            <X size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}
