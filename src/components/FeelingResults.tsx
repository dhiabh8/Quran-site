import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Bookmark as BookmarkIcon,
  Check,
  Copy,
  Headphones,
  Home,
  LoaderCircle,
  Pause,
  Play,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchVerses } from '../lib/api'
import {
  getFeeling,
  getFeelingPassages,
  getFeelingRefs,
  REFLECTION_DISCLAIMER_AR,
} from '../lib/feelings'
import { formatCount, ui } from '../lib/i18n'
import type {
  Bookmark,
  FeelingId,
  Settings,
  VerseLookup,
  VerseRef,
} from '../lib/types'
import { useTafsir } from '../lib/useTafsir'
import './feelings.css'
import { FeelingIcon } from './FeelingIcon'
import { ShareCard } from './ShareCard'
import { TafsirPanel } from './TafsirPanel'

interface FeelingResultsProps {
  feelingId: FeelingId
  settings: Settings
  bookmarks: Bookmark[]
  isOnline: boolean
  playing: VerseRef | null
  isPlaying: boolean
  onChooseAnother: () => void
  onBackHome: () => void
  onReadInContext: (surah: number, ayah: number) => void
  onPlayVerse: (ref: VerseRef) => void
  onToggleBookmark: (bookmark: Omit<Bookmark, 'key' | 'createdAt'>) => void
  onSaveCollection: (verses: VerseLookup[]) => void
  onSettingChange: (patch: Partial<Settings>) => void
  onToast: (message: string) => void
}

interface VerseCardProps {
  verse: VerseLookup
  settings: Settings
  isBookmarked: boolean
  isThisPlaying: boolean
  onRead: () => void
  onPlay: () => void
  onBookmark: () => void
  onSettingChange: (patch: Partial<Settings>) => void
  onToast: (message: string) => void
}

function VerseCard({
  verse,
  settings,
  isBookmarked,
  isThisPlaying,
  onRead,
  onPlay,
  onBookmark,
  onSettingChange,
  onToast,
}: VerseCardProps) {
  const [tafsirOpen, setTafsirOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const tafsir = useTafsir(
    settings.tafsirSource,
    tafsirOpen ? verse.surah : null,
    tafsirOpen ? verse.ayah : null,
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${verse.arabic}\n\n${verse.translation}\n\n— ${verse.surahName} ${verse.surah}:${verse.ayah}`)
      setCopied(true)
      onToast(ui.messages.ayahCopied)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      onToast(ui.messages.copyFailed)
    }
  }

  return (
    <article className="feeling-verse">
      <div className="feeling-verse-ref">
        <span className="feeling-verse-ref-name" dir="rtl" lang="ar">{verse.surahNameArabic}</span>
        <span className="feeling-verse-ref-en" dir="ltr">
          {formatCount(verse.surah)}:{formatCount(verse.ayah)}
        </span>
      </div>

      <p className="feeling-verse-arabic" dir="rtl" lang="ar" style={{ fontSize: `${Math.min(settings.arabicFontSize, 44)}px` }}>
        {verse.arabic}
      </p>

      {settings.showTranslation && (
        <p className="feeling-verse-translation">{verse.translation}</p>
      )}

      <div className="feeling-verse-actions" role="group" aria-label={ui.feelingsDetail.actionsLabel} dir="rtl" lang="ar">
        <button onClick={onRead} title={ui.feelingsDetail.readInQuran}>
          <ArrowUpRight size={15} /> <span>{ui.feelingsDetail.readInQuran}</span>
        </button>
        <button onClick={onPlay} aria-label={isThisPlaying ? ui.feelingsDetail.pause : ui.feelingsDetail.listen}>
          {isThisPlaying ? <Pause size={15} /> : <Play size={15} />}
          <span>{isThisPlaying ? ui.feelingsDetail.pause : ui.feelingsDetail.listen}</span>
        </button>
        <button
          className={tafsirOpen ? 'feeling-action-active' : ''}
          onClick={() => setTafsirOpen((open) => !open)}
          aria-expanded={tafsirOpen}
        >
          <BookOpen size={15} /> <span>{tafsirOpen ? ui.feelingsDetail.hideTafsir : ui.feelingsDetail.viewTafsir}</span>
        </button>
        <button className={isBookmarked ? 'feeling-action-active' : ''} onClick={onBookmark}>
          <BookmarkIcon size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? ui.feelingsDetail.saved : ui.feelingsDetail.bookmark}</span>
        </button>
        <button onClick={() => void handleCopy()}>
          {copied ? <Check size={15} /> : <Copy size={15} />} <span>{copied ? ui.feelingsDetail.copied : ui.feelingsDetail.copy}</span>
        </button>
        <button onClick={() => setShareOpen(true)}>
          <Share2 size={15} /> <span>{ui.feelingsDetail.share}</span>
        </button>
      </div>

      {tafsirOpen && (
        <TafsirPanel
          surahName={verse.surahNameArabic}
          ayah={verse.ayah}
          arabic={verse.arabic}
          sourceId={settings.tafsirSource}
          entry={tafsir.entry}
          loading={tafsir.loading}
          error={tafsir.error}
          closing={false}
          isBookmarked={isBookmarked}
          onSourceChange={(source) => onSettingChange({ tafsirSource: source })}
          onClose={() => setTafsirOpen(false)}
          onRetry={tafsir.reload}
          onCopy={(text) => {
            void navigator.clipboard.writeText(text).then(
              () => onToast(ui.messages.tafsirCopied),
              () => onToast(ui.messages.copyFailed),
            )
          }}
          onBookmark={onBookmark}
          onShare={() => setShareOpen(true)}
        />
      )}

      <ShareCard
        open={shareOpen}
        surahName={verse.surahName}
        surahNumber={verse.surah}
        ayah={verse.ayah}
        arabic={verse.arabic}
        translation={verse.translation}
        tafsirText={tafsirOpen ? tafsir.entry?.text : undefined}
        tafsirSource={tafsirOpen ? tafsir.entry?.sourceName : undefined}
        onClose={() => setShareOpen(false)}
        onToast={onToast}
      />
    </article>
  )
}

export function FeelingResults({
  feelingId,
  settings,
  bookmarks,
  isOnline,
  playing,
  isPlaying,
  onChooseAnother,
  onBackHome,
  onReadInContext,
  onPlayVerse,
  onToggleBookmark,
  onSaveCollection,
  onSettingChange,
  onToast,
}: FeelingResultsProps) {
  const feeling = getFeeling(feelingId)
  const passages = getFeelingPassages(feelingId)
  const [verses, setVerses] = useState<VerseLookup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setVerses([])

    fetchVerses(getFeelingRefs(feelingId))
      .then((data) => {
        if (active) setVerses(data)
      })
      .catch(() => {
        if (active) setError(ui.feelingsDetail.loadError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [feelingId, attempt])

  const verseMap = new Map(verses.map((verse) => [`${verse.surah}:${verse.ayah}`, verse]))

  const bookmarkVerse = (verse: VerseLookup) => {
    onToggleBookmark({
      surah: verse.surah,
      ayah: verse.ayah,
      surahName: verse.surahName,
      arabic: verse.arabic,
      translation: verse.translation,
    })
  }

  if (!feeling) {
    return (
      <div className="page">
        <div className="empty-state empty-state--large">
          <Sparkles size={30} />
          <h3 dir="rtl" lang="ar">{ui.feelingsDetail.unavailable}</h3>
          <button className="text-button" onClick={onChooseAnother} dir="rtl" lang="ar">{ui.feelingsDetail.chooseAnother}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="page feelings-results">
      <div className="feelings-results-top">
        <button className="text-button" onClick={onChooseAnother} dir="rtl" lang="ar">
          <ArrowLeft size={16} /> {ui.feelingsDetail.chooseAnother}
        </button>
        <button className="text-button" onClick={onBackHome} dir="rtl" lang="ar">
          <Home size={16} /> {ui.feelingsDetail.backHome}
        </button>
      </div>

      <header className="feelings-results-header">
        <span className="feelings-results-icon"><FeelingIcon id={feeling.id} size={26} /></span>
        <div>
          <span className="section-kicker">{ui.feelings.kicker}</span>
          <h1 dir="rtl" lang="ar">{feeling.arabic}</h1>
          <p className="feelings-results-intro-ar" dir="rtl" lang="ar">{feeling.introAr}</p>
        </div>
      </header>

      {!isOnline && (
        <p className="feelings-notice" role="status" dir="rtl" lang="ar">
          {ui.feelingsDetail.offline}
        </p>
      )}

      <aside className="feelings-disclaimer" aria-label={ui.feelingsDetail.reflectionsNote} dir="rtl" lang="ar">
        <p>{REFLECTION_DISCLAIMER_AR}</p>
      </aside>

      {loading ? (
        <div className="feelings-loading" role="status">
          <LoaderCircle className="spin" size={26} />
          <span dir="rtl" lang="ar">{ui.feelingsDetail.loading}</span>
        </div>
      ) : error ? (
        <div className="empty-state empty-state--large">
          <RefreshCw size={28} />
          <h3 dir="rtl" lang="ar">{error}</h3>
          <button className="primary-button" onClick={() => setAttempt((value) => value + 1)} dir="rtl" lang="ar">{ui.feelingsDetail.retry}</button>
        </div>
      ) : verses.length === 0 ? (
        <div className="empty-state empty-state--large">
          <Sparkles size={28} />
          <h3 dir="rtl" lang="ar">{ui.feelingsDetail.empty}</h3>
          <button className="primary-button" onClick={onChooseAnother} dir="rtl" lang="ar">{ui.feelingsDetail.chooseAnother}</button>
        </div>
      ) : (
        <>
          <div className="feelings-source-line" dir="rtl" lang="ar">
            <span>{ui.feelingsDetail.sourceArabic} {ui.feelingsDetail.sourceArabicText}</span>
            <span>{ui.feelingsDetail.sourceTranslation} {ui.feelingsDetail.sourceTranslationText}</span>
            <span>{ui.feelingsDetail.reflectionsNote}</span>
          </div>

          {passages.map((passage, index) => {
            const passageVerses = passage.refs
              .map((ref) => verseMap.get(`${ref.surah}:${ref.ayah}`))
              .filter((verse): verse is VerseLookup => Boolean(verse))

            if (passageVerses.length === 0) return null

            return (
              <section className="feeling-passage" key={`${feelingId}-${index}`} aria-labelledby={`passage-${feelingId}-${index}`}>
                <div className="feeling-passage-head">
                  <span className="feeling-passage-index" dir="ltr">{formatCount(index + 1)}</span>
                  <div>
                    <h2 id={`passage-${feelingId}-${index}`} dir="rtl" lang="ar">{passage.themeAr}</h2>
                  </div>
                </div>
                <p className="feeling-passage-note-ar" dir="rtl" lang="ar">{passage.noteAr}</p>

                <div className="feeling-passage-verses">
                  {passageVerses.map((verse) => (
                    <VerseCard
                      key={`${verse.surah}:${verse.ayah}`}
                      verse={verse}
                      settings={settings}
                      isBookmarked={bookmarks.some((item) => item.key === `${verse.surah}:${verse.ayah}`)}
                      isThisPlaying={isPlaying && playing?.surah === verse.surah && playing?.ayah === verse.ayah}
                      onRead={() => onReadInContext(verse.surah, verse.ayah)}
                      onPlay={() => onPlayVerse({ surah: verse.surah, ayah: verse.ayah })}
                      onBookmark={() => bookmarkVerse(verse)}
                      onSettingChange={onSettingChange}
                      onToast={onToast}
                    />
                  ))}
                </div>
              </section>
            )
          })}

          <div className="feelings-results-footer">
            <button className="primary-button" onClick={onChooseAnother} dir="rtl" lang="ar">
              <RefreshCw size={16} /> {ui.feelingsDetail.chooseAnother}
            </button>
            <button className="ghost-button" onClick={() => onSaveCollection(verses)} dir="rtl" lang="ar">
              <BookmarkIcon size={16} /> {ui.feelingsDetail.saveCollection}
            </button>
            <button className="text-button" onClick={onBackHome} dir="rtl" lang="ar">
              <Home size={16} /> {ui.feelingsDetail.backHome}
            </button>
          </div>

          <p className="feelings-audio-hint" dir="rtl" lang="ar">
            <Headphones size={14} /> {ui.feelingsDetail.audioHint}
          </p>
        </>
      )}
    </div>
  )
}
