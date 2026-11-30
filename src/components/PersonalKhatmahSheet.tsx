import { X } from 'lucide-react'
import { ui } from '../lib/i18n'
import type { ReadingProgressState } from '../lib/readingProgress'
import { ReadingProgressCard } from './ReadingProgressCard'

interface PersonalKhatmahSheetProps {
  open: boolean
  progress: ReadingProgressState
  onClose: () => void
  onContinue: () => void
  onStartKhatmah: (targetDays: number) => void
  onCompleteKhatmah: () => void
  onAbandonKhatmah: () => void
}

export function PersonalKhatmahSheet({
  open,
  progress,
  onClose,
  onContinue,
  onStartKhatmah,
  onCompleteKhatmah,
  onAbandonKhatmah,
}: PersonalKhatmahSheetProps) {
  if (!open) return null

  return (
    <div className="simple-sheet-scrim" onPointerDown={onClose}>
      <section
        className="simple-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={ui.moreGroups.personalKhatmah}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="simple-sheet-head">
          <strong dir="rtl" lang="ar">{ui.moreGroups.personalKhatmah}</strong>
          <button className="icon-button" onClick={onClose} aria-label={ui.nav.closeMenu}>
            <X size={18} />
          </button>
        </div>
        <ReadingProgressCard
          progress={progress}
          onStartKhatmah={onStartKhatmah}
          onCompleteKhatmah={onCompleteKhatmah}
          onAbandonKhatmah={onAbandonKhatmah}
          onContinue={onContinue}
        />
      </section>
    </div>
  )
}
