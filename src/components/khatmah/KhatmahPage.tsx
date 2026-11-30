import {
  ArrowLeft,
  Check,
  Copy,
  Home,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  assignJuz,
  autoAssignJuz,
  getKhatmahPreview,
  getKhatmahSnapshot,
  joinKhatmah,
  khatmahInviteUrl,
  selfSelectJuz,
  setJoiningOpen,
  setJuzStatus,
  subscribeToKhatmah,
  updateDisplayName,
} from '../../lib/khatmah'
import { khatmahCopy } from '../../lib/khatmahCopy'
import type { KhatmahPreview, KhatmahSnapshot } from '../../lib/khatmahTypes'
import { JuzCard } from './JuzCard'
import './khatmah.css'

interface KhatmahPageProps {
  inviteRef: string
  configured: boolean
  onBack: () => void
  onHome: () => void
  onOpenSurah: (surah: number, ayah?: number) => void
  onToast: (message: string) => void
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function KhatmahPage({ inviteRef, configured, onBack, onHome, onOpenSurah, onToast }: KhatmahPageProps) {
  const [preview, setPreview] = useState<KhatmahPreview | null>(null)
  const [snapshot, setSnapshot] = useState<KhatmahSnapshot | null>(null)
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [connected, setConnected] = useState(true)
  const [displayName, setDisplayName] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')

  const load = useCallback(async () => {
    if (!configured) {
      setError(khatmahCopy.notConfigured)
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const nextPreview = await getKhatmahPreview(inviteRef)
      setPreview(nextPreview)
      if (nextPreview.viewer_is_member) {
        setSnapshot(await getKhatmahSnapshot(nextPreview.id))
      } else {
        setSnapshot(null)
      }
    } catch (err) {
      setPreview(null)
      setSnapshot(null)
      setError(errorMessage(err, khatmahCopy.openError))
    } finally {
      setLoading(false)
    }
  }, [configured, inviteRef])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!snapshot?.khatmah.id) return
    let timer = 0
    const unsubscribe = subscribeToKhatmah(
      snapshot.khatmah.id,
      () => {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => void load(), 140)
      },
      setConnected,
    )
    const onOnline = () => void load()
    window.addEventListener('online', onOnline)
    return () => {
      window.clearTimeout(timer)
      unsubscribe()
      window.removeEventListener('online', onOnline)
    }
  }, [snapshot?.khatmah.id, load])

  const run = async (action: () => Promise<void>, success?: string) => {
    setBusy(true)
    setActionError('')
    try {
      await action()
      if (success) onToast(success)
      await load()
    } catch (err) {
      const message = errorMessage(err, khatmahCopy.genericError)
      setActionError(message)
      onToast(message)
    } finally {
      setBusy(false)
    }
  }

  const handleJoin = (event: FormEvent) => {
    event.preventDefault()
    if (displayName.trim().length < 2) {
      setActionError(khatmahCopy.joinNameError)
      return
    }
    void run(() => joinKhatmah(inviteRef, displayName), khatmahCopy.joinedSuccess)
  }

  const handleNameSave = (event: FormEvent) => {
    event.preventDefault()
    if (!snapshot?.currentParticipantId || nameDraft.trim().length < 2) return
    void run(
      () => updateDisplayName(snapshot.currentParticipantId as string, nameDraft),
      khatmahCopy.nameUpdated,
    ).then(() => setEditingName(false))
  }

  const inviteUrl = configured ? khatmahInviteUrl(inviteRef) : ''
  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      onToast(khatmahCopy.copySuccess)
    } catch {
      onToast(khatmahCopy.copyError)
    }
  }
  const shareWhatsApp = () => {
    const text = `${khatmahCopy.shareWhatsAppPrefix}${preview ? ` — ${preview.title}` : ''}: ${inviteUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <div className="page khatmah-page">
        <div className="khatmah-loading" role="status">
          <LoaderCircle className="spin" size={28} /> {khatmahCopy.opening}
        </div>
      </div>
    )
  }

  if (error || !preview) {
    return (
      <div className="page khatmah-page">
        <div className="khatmah-empty khatmah-empty--large">
          <LockKeyhole size={30} />
          <h3>{error || khatmahCopy.openError}</h3>
          <p>{khatmahCopy.checkInvitation}</p>
          <button className="primary-button" onClick={onBack}>
            <ArrowLeft size={16} /> {khatmahCopy.sharedKhatmah}
          </button>
        </div>
      </div>
    )
  }

  const title = snapshot?.khatmah.title ?? preview.title
  const description = snapshot?.khatmah.description ?? preview.description
  const participants = snapshot?.participants ?? []
  const juz = snapshot?.juz ?? []
  const completed = juz.filter((item) => item.status === 'completed').length
  const percent = Math.round((completed / 30) * 100)
  const isOwner = snapshot?.isOwner ?? false
  const currentName = participants.find((item) => item.id === snapshot?.currentParticipantId)?.display_name

  return (
    <div className="page khatmah-page">
      <div className="khatmah-page-top">
        <button className="text-button" onClick={onBack}>
          <ArrowLeft size={16} /> {khatmahCopy.sharedKhatmah}
        </button>
        <span className={`khatmah-connection ${connected ? 'is-online' : 'is-offline'}`}>
          {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
          {connected ? khatmahCopy.liveOn : khatmahCopy.reconnecting}
        </span>
      </div>

      <header className="khatmah-hero">
        <div>
          <span className="section-kicker">{khatmahCopy.journeyKicker}</span>
          <h1>{title}</h1>
          <p className="khatmah-hero-ar" dir="rtl" lang="ar">الختمة الجماعية</p>
          {description && <p className="khatmah-hero-description">{description}</p>}
          <div className="khatmah-hero-meta">
            <span><Users size={14} /> {preview.participant_count} {khatmahCopy.participantUnit}</span>
            {preview.target_date && <span>{khatmahCopy.targetPrefix}{preview.target_date}</span>}
            {snapshot?.khatmah.status === 'completed' && <span className="khatmah-badge khatmah-badge--completed">{khatmahCopy.completedStatus}</span>}
          </div>
        </div>
        <div className="khatmah-invite" dir="ltr">
          <span>{khatmahCopy.invitationLink}</span>
          <code>{inviteUrl}</code>
          <div className="khatmah-invite-actions">
            <button className="ghost-button" onClick={() => void copyInvite()}><Copy size={15} /> {khatmahCopy.copyLink}</button>
            <button className="primary-button" onClick={shareWhatsApp}>{khatmahCopy.shareWhatsApp}</button>
          </div>
        </div>
      </header>

      {actionError && <div className="khatmah-error" role="alert">{actionError}</div>}

      {!snapshot ? (
        <section className="khatmah-join-panel">
          <span className="section-kicker">{khatmahCopy.invitedKicker}</span>
          <h2>{khatmahCopy.joinThisKhatmah}</h2>
          <p>{khatmahCopy.joinIntro}</p>
          {!preview.joining_open && (
            <p className="khatmah-error" role="status">
              {khatmahCopy.joiningClosed}
            </p>
          )}
          <form onSubmit={handleJoin}>
            <label htmlFor="khatmah-name">{khatmahCopy.yourDisplayName}</label>
            <div className="khatmah-join-row">
              <input
                id="khatmah-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={60}
                placeholder={khatmahCopy.maryamPlaceholder}
                disabled={!preview.joining_open || busy}
              />
              <button className="primary-button" disabled={!preview.joining_open || busy}>
                {busy ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
                {khatmahCopy.joinKhatmah}
              </button>
            </div>
          </form>
          <p className="khatmah-privacy-note">
            {khatmahCopy.privacyNote}
          </p>
          <button className="text-button" onClick={onHome}><Home size={15} /> {khatmahCopy.backToNoorHome}</button>
        </section>
      ) : (
        <>
          {completed === 30 ? (
            <section className="khatmah-complete" aria-labelledby="khatmah-complete-heading">
              <Sparkles size={34} />
              <h2 id="khatmah-complete-heading" dir="rtl" lang="ar">الحمد لله، اكتملت الختمة!</h2>
              <p dir="rtl" lang="ar">اجتمعتم على تلاوة كتاب الله، تقبّل الله منكم.</p>
              <p className="khatmah-complete-en">
                {khatmahCopy.completionEn}
              </p>
              <div className="khatmah-complete-actions">
                <button className="primary-button" onClick={onBack}>{khatmahCopy.viewHistory}</button>
                <button className="ghost-button" onClick={onHome}>{khatmahCopy.backToHome}</button>
              </div>
            </section>
          ) : (
            <section className="khatmah-dashboard" aria-label={khatmahCopy.sharedProgressAria}>
              <div className="khatmah-progress-head">
                <div>
                  <span className="section-kicker">{khatmahCopy.progressKicker}</span>
                  <h2>{percent}% {khatmahCopy.percentComplete}</h2>
                </div>
                <button className="text-button" disabled={busy} onClick={() => void load()}>
                  <RefreshCw size={15} /> {khatmahCopy.refresh}
                </button>
              </div>
              <div className="khatmah-progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${percent}%` }} />
              </div>
              <div className="khatmah-stats">
                <div><strong>{completed}</strong><span>{khatmahCopy.completedJuz}</span></div>
                <div><strong>{30 - completed}</strong><span>{khatmahCopy.remainingJuz}</span></div>
                <div><strong>{participants.length}</strong><span>{khatmahCopy.participantsLabel}</span></div>
              </div>
            </section>
          )}

          <section className="khatmah-participants" aria-labelledby="khatmah-participants-heading">
            <div className="khatmah-section-head">
              <h2 id="khatmah-participants-heading">{khatmahCopy.participantsLabel}</h2>
              {isOwner && (
                <div className="khatmah-owner-controls">
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => void run(() => autoAssignJuz(snapshot.khatmah.id), khatmahCopy.distributedToast)}
                  >
                    {khatmahCopy.autoAssign}
                  </button>
                  <label className="khatmah-toggle">
                    <input
                      type="checkbox"
                      checked={snapshot.khatmah.joining_open}
                      disabled={busy}
                      onChange={(event) => void run(() => setJoiningOpen(snapshot.khatmah.id, event.target.checked), khatmahCopy.joiningUpdated)}
                    />
                    {khatmahCopy.allowNewParticipants}
                  </label>
                </div>
              )}
            </div>
            <div className="khatmah-participant-list">
              {participants.map((participant) => {
                const mine = juz.filter((item) => item.assigned_to === participant.id).length
                const done = juz.filter((item) => item.assigned_to === participant.id && item.status === 'completed').length
                return (
                  <div className="khatmah-participant" key={participant.id}>
                    <span className="khatmah-avatar">{participant.display_name.slice(0, 1).toUpperCase()}</span>
                    <div>
                      <strong>{participant.display_name}</strong>
                      <span>{participant.role === 'owner' ? khatmahCopy.creatorRole : khatmahCopy.participantRole} · {done}/{mine} {khatmahCopy.juzUnit}</span>
                    </div>
                    {participant.id === snapshot.currentParticipantId && !editingName && (
                      <button className="text-button" onClick={() => { setNameDraft(participant.display_name); setEditingName(true) }}>{khatmahCopy.editName}</button>
                    )}
                  </div>
                )
              })}
            </div>
            {editingName && currentName && (
              <form className="khatmah-name-form" onSubmit={handleNameSave}>
                <label htmlFor="khatmah-rename">{khatmahCopy.updateDisplayName}</label>
                <div className="khatmah-join-row">
                  <input id="khatmah-rename" value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} maxLength={60} />
                  <button className="ghost-button" disabled={busy}>{khatmahCopy.save}</button>
                  <button type="button" className="text-button" onClick={() => setEditingName(false)}>{khatmahCopy.cancel}</button>
                </div>
              </form>
            )}
          </section>

          <section className="khatmah-section" aria-labelledby="khatmah-juz-heading">
            <div className="khatmah-section-head">
              <div>
                <span className="section-kicker">{khatmahCopy.thirtyJuzKicker}</span>
                <h2 id="khatmah-juz-heading">{khatmahCopy.juzAssignments}</h2>
              </div>
              <span className="khatmah-hint">
                {khatmahCopy.readerHint}
              </span>
            </div>
            <div className="khatmah-juz-grid">
              {juz.length === 0 ? (
                <div className="khatmah-empty">
                  <p>{khatmahCopy.noJuzRecords}</p>
                </div>
              ) : (
                juz.map((item) => (
                  <JuzCard
                    key={item.id}
                    juz={item}
                    participants={participants}
                    isOwner={isOwner}
                    currentParticipantId={snapshot.currentParticipantId}
                    busy={busy}
                    onAssign={(participantId) => void run(() => assignJuz(item.id, participantId))}
                    onSelect={() => void run(() => selfSelectJuz(item.id), khatmahCopy.juzAddedToast)}
                    onStatus={(status: 'in_progress' | 'completed' | 'assigned') =>
                      void run(() => setJuzStatus(item.id, status), status === 'completed' ? khatmahCopy.juzCompletedToast : undefined)
                    }
                    onRead={(surah, ayah) => onOpenSurah(surah, ayah)}
                    onToast={onToast}
                  />
                ))
              )}
            </div>
          </section>

          <p className="khatmah-no-gamification">
            {khatmahCopy.noGamification}
          </p>
        </>
      )}
    </div>
  )
}
