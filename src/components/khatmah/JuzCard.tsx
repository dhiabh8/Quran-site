import { BookOpen, Check, CircleDot, LoaderCircle, UserPlus } from 'lucide-react'
import { fetchJuz } from '../../lib/api'
import { khatmahCopy } from '../../lib/khatmahCopy'
import type { KhatmahJuz, KhatmahParticipant } from '../../lib/khatmahTypes'
import './khatmah.css'

interface JuzCardProps {
  juz: KhatmahJuz
  participants: KhatmahParticipant[]
  isOwner: boolean
  currentParticipantId: string | null
  busy: boolean
  onAssign: (participantId: string | null) => void
  onSelect: () => void
  onStatus: (status: 'in_progress' | 'completed' | 'assigned') => void
  onRead: (surah: number, ayah: number) => void
  onToast: (message: string) => void
}

const STATUS_LABELS: Record<KhatmahJuz['status'], string> = {
  available: khatmahCopy.statusAvailable,
  assigned: khatmahCopy.statusAssigned,
  in_progress: khatmahCopy.statusInProgress,
  completed: khatmahCopy.statusCompleted,
}

export function JuzCard({
  juz,
  participants,
  isOwner,
  currentParticipantId,
  busy,
  onAssign,
  onSelect,
  onStatus,
  onRead,
  onToast,
}: JuzCardProps) {
  const assignee = participants.find((item) => item.id === juz.assigned_to)
  const isMine = Boolean(currentParticipantId && juz.assigned_to === currentParticipantId)
  const isCompleted = juz.status === 'completed'

  const openInReader = async () => {
    try {
      const info = await fetchJuz(juz.juz_number)
      onRead(info.firstSurah.number, info.firstAyah)
    } catch {
      onToast(khatmahCopy.juzOpenError)
    }
  }

  return (
    <article className={`khatmah-juz-card khatmah-juz-card--${juz.status}`}>
      <div className="khatmah-juz-head">
        <span className="khatmah-juz-number">{String(juz.juz_number).padStart(2, '0')}</span>
        <span className={`khatmah-juz-status khatmah-juz-status--${juz.status}`}>
          {juz.status === 'completed' ? <Check size={11} /> : <CircleDot size={11} />}
          {STATUS_LABELS[juz.status]}
        </span>
      </div>

      <p className="khatmah-juz-assignee">
        {assignee ? assignee.display_name : khatmahCopy.notAssigned}
      </p>

      <button className="khatmah-juz-read" onClick={() => void openInReader()}>
        <BookOpen size={13} /> {khatmahCopy.readJuz}
      </button>

      {isOwner && !isCompleted && (
        <label className="khatmah-juz-select">
          <span>{khatmahCopy.assignTo}</span>
          <select
            value={juz.assigned_to ?? ''}
            disabled={busy}
            onChange={(event) => onAssign(event.target.value || null)}
          >
            <option value="">{khatmahCopy.statusAvailable}</option>
            {participants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.display_name}
                {participant.role === 'owner' ? khatmahCopy.creatorSuffix : ''}
              </option>
            ))}
          </select>
        </label>
      )}

      {!isOwner && isMine && !isCompleted && (
        <div className="khatmah-juz-actions">
          {juz.status === 'assigned' && (
            <button disabled={busy} onClick={() => onStatus('in_progress')}>
              <LoaderCircle size={13} /> {khatmahCopy.startReading}
            </button>
          )}
          {juz.status === 'in_progress' && (
            <button disabled={busy} onClick={() => onStatus('completed')}>
              <Check size={13} /> {khatmahCopy.markComplete}
            </button>
          )}
          {juz.status === 'in_progress' && (
            <button className="khatmah-juz-quiet" disabled={busy} onClick={() => onStatus('assigned')}>
              {khatmahCopy.undoStart}
            </button>
          )}
        </div>
      )}

      {isMine && isCompleted && (
        <button className="khatmah-juz-quiet" disabled={busy} onClick={() => onStatus('assigned')}>
          {khatmahCopy.correctionNotComplete}
        </button>
      )}

      {!isOwner && !isMine && juz.status === 'available' && currentParticipantId && (
        <button className="khatmah-juz-select-btn" disabled={busy} onClick={onSelect}>
          <UserPlus size={13} /> {khatmahCopy.chooseJuz}
        </button>
      )}
    </article>
  )
}
