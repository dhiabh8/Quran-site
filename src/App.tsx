import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioBar } from './components/AudioBar'
import { Bookmarks } from './components/Bookmarks'
import { BottomNav } from './components/BottomNav'
import { FeelingResults } from './components/FeelingResults'
import { FeelingsHome } from './components/FeelingsHome'
import { Home } from './components/Home'
import { Juz } from './components/Juz'
import { KhatmahList } from './components/khatmah/KhatmahList'
import { KhatmahPage } from './components/khatmah/KhatmahPage'
import { Reader } from './components/Reader'
import { SearchOverlay } from './components/SearchOverlay'
import { DEFAULT_SETTINGS, SettingsDrawer } from './components/SettingsDrawer'
import { Sidebar } from './components/Sidebar'
import { PersonalKhatmahSheet } from './components/PersonalKhatmahSheet'
import { Surahs } from './components/Surahs'
import { Tasbih } from './components/Tasbih'
import { Topbar } from './components/Topbar'
import { fetchAudioForAyah, fetchAudioForSurah, fetchSurahs } from './lib/api'
import { formatCount, ui } from './lib/i18n'
import { applyServiceWorkerUpdate } from './lib/pwa'
import { buildRoute, parseRoute, pushRoute } from './lib/router'
import { isSupabaseConfigured } from './lib/supabase'
import type {
  Bookmark,
  FeelingId,
  LastRead,
  Settings,
  SurahDetail,
  SurahSummary,
  VerseLookup,
  VerseRef,
  View,
} from './lib/types'
import { useStoredState } from './lib/useStoredState'
import { useReadingProgress } from './lib/useReadingProgress'

const VIEW_TITLES: Record<View, string> = {
  home: ui.topbar.home,
  surahs: ui.topbar.surahs,
  juz: ui.topbar.juz,
  tasbih: ui.topbar.tasbih,
  bookmarks: ui.topbar.bookmarks,
  reader: '',
  feelings: ui.topbar.feelings,
  khatmahs: ui.topbar.khatmahs,
  khatmah: ui.topbar.khatmah,
}

const initialRoute = parseRoute(window.location.pathname)

export default function App() {
  const [view, setView] = useState<View>(initialRoute.view)
  const [khatmahRef, setKhatmahRef] = useState(initialRoute.khatmahRef ?? '')
  const [surahs, setSurahs] = useState<SurahSummary[]>([])
  const [surahsLoading, setSurahsLoading] = useState(true)
  const [surahNumber, setSurahNumber] = useState(initialRoute.surah ?? 1)
  const [highlightAyah, setHighlightAyah] = useState<number | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [personalKhatmahOpen, setPersonalKhatmahOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [feelingId, setFeelingId] = useState<FeelingId | null>(null)
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null)
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  const [updateRegistration, setUpdateRegistration] = useState<ServiceWorkerRegistration | null>(null)

  const [settings, setSettings] = useStoredState<Settings>('noor.settings', DEFAULT_SETTINGS)
  const [bookmarks, setBookmarks] = useStoredState<Bookmark[]>('noor.bookmarks', [])
  const [lastRead, setLastRead] = useStoredState<LastRead | null>('noor.lastRead', null)
  const [recentFeelings, setRecentFeelings] = useStoredState<FeelingId[]>('noor.feelings.recent', [])
  const { state: readingProgressState, record: recordReading, start: startKhatmahPlan, complete: completeKhatmahPlan, abandon: abandonKhatmahPlan, ensureLastPosition } = useReadingProgress()

  const audioRef = useRef<HTMLAudioElement>(null)
  const audioSurahRef = useRef<number | null>(null)
  const playingAyahRef = useRef<number | null>(null)
  const audioRequestRef = useRef(0)
  const audioFromVerseRef = useRef(false)
  const [audioSurah, setAudioSurah] = useState<number | null>(null)
  const [audioFromVerse, setAudioFromVerse] = useState(false)
  const [playingAyah, setPlayingAyah] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const showToast = useCallback((message: string) => setToast(message), [])

  useEffect(() => {
    if (lastRead) {
      ensureLastPosition(lastRead)
    }
  }, [lastRead, ensureLastPosition])

  useEffect(() => {
    let active = true
    fetchSurahs()
      .then((data) => {
        if (active) setSurahs(data)
      })
      .catch(() => {
        if (active) showToast(ui.messages.surahsError)
      })
      .finally(() => {
        if (active) setSurahsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', settings.theme === 'dark' ? '#123c32' : '#f7f5ef')
  }, [settings.theme])

  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine)
    const handleSwUpdate = (event: Event) => {
      const detail = (event as CustomEvent<ServiceWorkerRegistration>).detail
      if (detail) setUpdateRegistration(detail)
    }
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)
    window.addEventListener('noor:sw-update', handleSwUpdate as EventListener)
    return () => {
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
      window.removeEventListener('noor:sw-update', handleSwUpdate as EventListener)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const handlePopState = () => {
      const route = parseRoute(window.location.pathname)
      setView(route.view)
      if (route.khatmahRef) setKhatmahRef(route.khatmahRef)
      if (route.surah) setSurahNumber(route.surah)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setSettingsOpen(false)
        setSidebarOpen(false)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  // When the reciter changes mid-recitation, swap the audio source in place.
  useEffect(() => {
    if (audioSurahRef.current === null || playingAyahRef.current === null) return
    let active = true
    const surah = audioSurahRef.current
    const ayah = playingAyahRef.current
    fetchAudioForSurah(surah, settings.reciter)
      .then((urls) => {
        if (!active || !audioRef.current || !urls[ayah - 1]) return
        const audio = audioRef.current
        const wasPlaying = !audio.paused
        audio.src = urls[ayah - 1]
        if (wasPlaying) void audio.play().catch(() => setIsPlaying(false))
      })
      .catch(() => setIsPlaying(false))
    return () => {
      active = false
    }
  }, [settings.reciter])

  const handleSurahLoaded = useCallback((detail: SurahDetail) => {
    setSurahDetail(detail)
  }, [])

  const handleReadProgress = useCallback(
    (surah: number, ayah: number) => {
      const meta = surahs.find((item) => item.number === surah)
      const surahName = meta?.englishName || `Surah ${surah}`
      recordReading({ surah, ayah, surahName })
      setLastRead((current) =>
        current?.surah === surah && current.ayah === ayah
          ? current
          : {
              surah,
              ayah,
              surahName,
              timestamp: Date.now(),
            },
      )
    },
    [surahs, setLastRead, recordReading],
  )

  const openSurah = useCallback(
    (number: number, ayah?: number) => {
      setSurahNumber(number)
      setView('reader')
      pushRoute(buildRoute('reader', { surah: number }))
      setHighlightAyah(ayah ?? null)
      setSearchOpen(false)
      const meta = surahs.find((item) => item.number === number)
      const nextLastRead = {
        surah: number,
        ayah: ayah ?? 1,
        surahName: meta?.englishName || `Surah ${number}`,
        timestamp: Date.now(),
      }
      recordReading({ surah: nextLastRead.surah, ayah: nextLastRead.ayah, surahName: nextLastRead.surahName })
      setLastRead(nextLastRead)
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [surahs, setLastRead, recordReading],
  )

  const navigate = (next: View, options?: { khatmahRef?: string; surah?: number }) => {
    setView(next)
    if (options?.khatmahRef !== undefined) setKhatmahRef(options.khatmahRef)
    if (options?.surah !== undefined) setSurahNumber(options.surah)
    pushRoute(buildRoute(next, options))
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const openKhatmah = (inviteRef: string) => navigate('khatmah', { khatmahRef: inviteRef })

  const openFeeling = useCallback(
    (id: FeelingId) => {
      setFeelingId(id)
      setRecentFeelings((current) => [id, ...current.filter((item) => item !== id)].slice(0, 6))
      setView('feelings')
      pushRoute(buildRoute('feelings'))
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [setRecentFeelings],
  )

  const openFeelingsIndex = () => {
    setFeelingId(null)
    navigate('feelings')
  }

  const chooseAnotherFeeling = () => {
    openFeelingsIndex()
  }

  const openPrayerTimes = () => {
    navigate('home')
    window.setTimeout(() => {
      document.getElementById('prayer-times')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const startPersonalKhatmah = (days: number) => {
    const surahName = surahs.find((item) => item.number === 1)?.name || 'سُورَةُ الفَاتِحَةِ'
    const pos = lastRead ?? { surah: 1, ayah: 1, surahName, timestamp: Date.now() }
    startKhatmahPlan(days, pos)
    showToast(ui.khatmah.startedToast)
  }

  const completePersonalKhatmah = () => {
    completeKhatmahPlan()
    showToast(ui.khatmah.completedToast)
  }

  const abandonPersonalKhatmah = () => {
    abandonKhatmahPlan()
    showToast(ui.khatmah.resetToast)
  }

  const saveFeelingCollection = (items: VerseLookup[]) => {
    const additions: Bookmark[] = items
      .filter((verse) => !bookmarks.some((item) => item.key === `${verse.surah}:${verse.ayah}`))
      .map((verse) => ({
        key: `${verse.surah}:${verse.ayah}`,
        surah: verse.surah,
        ayah: verse.ayah,
        surahName: verse.surahName,
        arabic: verse.arabic,
        translation: verse.translation,
        createdAt: Date.now(),
      }))

    if (additions.length === 0) {
      showToast(ui.messages.allVersesSaved)
      return
    }
    setBookmarks((current) => [...additions.filter((item) => !current.some((saved) => saved.key === item.key)), ...current])
    showToast(`${formatCount(additions.length)} ${ui.pages.ayah} · ${ui.messages.versesSaved}`)
  }

  const updateSettings = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))

  const toggleBookmark = (bookmark: Omit<Bookmark, 'key' | 'createdAt'>) => {
    const key = `${bookmark.surah}:${bookmark.ayah}`
    const exists = bookmarks.some((item) => item.key === key)
    setBookmarks((current) =>
      exists
        ? current.filter((item) => item.key !== key)
        : [{ ...bookmark, key, createdAt: Date.now() }, ...current],
    )
    showToast(exists ? ui.messages.bookmarkRemoved : ui.messages.bookmarked)
  }

  const playAyah = useCallback(
    (number: number) => {
      const detail = surahDetail
      const audio = audioRef.current
      if (!detail || !audio) return
      const ayah = detail.ayahs.find((item) => item.numberInSurah === number)
      if (!ayah?.audio) return

      if (audioSurahRef.current === detail.number && playingAyahRef.current === number) {
        if (audio.paused) {
          void audio.play().catch(() => setIsPlaying(false))
        } else {
          audio.pause()
        }
        return
      }

      audioSurahRef.current = detail.number
      playingAyahRef.current = number
      audioFromVerseRef.current = false
      setAudioFromVerse(false)
      setAudioSurah(detail.number)
      setPlayingAyah(number)
      audio.src = ayah.audio
      audio.currentTime = 0
      setCurrentTime(0)
      setDuration(0)
      void audio.play().catch(() => setIsPlaying(false))
    },
    [surahDetail],
  )

  // Plays a verse from the Feelings collection using the same audio element,
  // reciter setting and AudioBar as the reader.
  const playVerse = useCallback(
    (ref: VerseRef) => {
      const audio = audioRef.current
      if (!audio) return

      if (audioSurahRef.current === ref.surah && playingAyahRef.current === ref.ayah) {
        if (audio.paused) void audio.play().catch(() => setIsPlaying(false))
        else audio.pause()
        return
      }

      const request = ++audioRequestRef.current
      fetchAudioForAyah(ref, settings.reciter)
        .then((url) => {
          if (request !== audioRequestRef.current || !audioRef.current) return
          const element = audioRef.current
          audioSurahRef.current = ref.surah
          playingAyahRef.current = ref.ayah
          audioFromVerseRef.current = true
          setAudioFromVerse(true)
          setAudioSurah(ref.surah)
          setPlayingAyah(ref.ayah)
          element.src = url
          element.currentTime = 0
          setCurrentTime(0)
          setDuration(0)
          void element.play().catch(() => setIsPlaying(false))
        })
        .catch(() => {
          if (request === audioRequestRef.current) showToast(ui.messages.audioUnavailable)
        })
    },
    [settings.reciter, showToast],
  )

  const stopAudio = () => {
    audioRef.current?.pause()
    if (audioRef.current) audioRef.current.src = ''
    audioSurahRef.current = null
    playingAyahRef.current = null
    audioFromVerseRef.current = false
    setAudioFromVerse(false)
    setAudioSurah(null)
    setPlayingAyah(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
  }

  const skipAyah = (delta: number) => {
    if (audioFromVerseRef.current) return
    if (playingAyah === null || !surahDetail || surahDetail.number !== audioSurah) return
    const next = playingAyah + delta
    if (next < 1 || next > surahDetail.numberOfAyahs) return
    playAyah(next)
  }

  const handleAudioEnded = () => {
    if (audioFromVerseRef.current) {
      stopAudio()
      return
    }
    if (playingAyahRef.current !== null) skipAyah(1)
    if (playingAyahRef.current === surahDetail?.numberOfAyahs) {
      stopAudio()
    }
  }

  const togglePlayback = () => {
    if (playingAyah !== null && audioRef.current && audioSurah === surahNumber) {
      if (audioRef.current.paused) void audioRef.current.play().catch(() => setIsPlaying(false))
      else audioRef.current.pause()
    } else {
      playAyah(1)
    }
  }

  const audioSurahName = surahs.find((item) => item.number === audioSurah)?.name.replace('سُورَةُ ', '') || ui.messages.quran

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        onNavigate={navigate}
        lastRead={lastRead}
        onContinue={() => lastRead && openSurah(lastRead.surah, lastRead.ayah)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-shell">
        <Topbar
          view={view}
          title={VIEW_TITLES[view]}
          onBack={() => navigate(view === 'feelings' ? 'home' : view === 'khatmah' ? 'khatmahs' : 'surahs')}
          backLabel={view === 'feelings' ? ui.nav.home : view === 'khatmah' ? ui.nav.sharedKhatmah : undefined}
          onSearch={() => setSearchOpen(true)}
          onSettings={() => setSettingsOpen(true)}
          onMenu={() => setSidebarOpen(true)}
        />

        <main className="main-content">
          {!isOnline && (
            <div className="offline-banner" role="status" aria-live="polite">
              أنت غير متصل بالإنترنت. يمكنك متابعة استخدام الموارد المحفوظة مسبقاً، بينما قد لا تعمل التلاوة المباشرة أو مصادر التفسير البعيدة أو المزامنة.
            </div>
          )}
          {view === 'home' && (
            <Home
              surahs={surahs}
              loading={surahsLoading}
              lastRead={lastRead}
              onOpenSurah={(number, ayah) => openSurah(number, ayah)}
              onNavigate={navigate}
              onSearch={() => setSearchOpen(true)}
              onToast={showToast}
              readingProgress={readingProgressState}
              onOpenPersonalKhatmah={() => setPersonalKhatmahOpen(true)}
              feelings={<FeelingsHome compact onSelect={openFeeling} recent={recentFeelings} onViewAll={openFeelingsIndex} />}
            />
          )}
          {view === 'surahs' && (
            <Surahs surahs={surahs} loading={surahsLoading} onOpenSurah={(number) => openSurah(number)} />
          )}
          {view === 'juz' && (
            <Juz onOpenJuz={(surah, ayah) => openSurah(surah, ayah)} />
          )}
          {view === 'tasbih' && (
            <Tasbih
              onToast={showToast}
              theme={settings.theme}
              onToggleTheme={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
            />
          )}
          {view === 'bookmarks' && (
            <Bookmarks
              bookmarks={bookmarks}
              onOpen={(surah, ayah) => openSurah(surah, ayah)}
              onRemove={(key) => setBookmarks((current) => current.filter((item) => item.key !== key))}
            />
          )}
          {view === 'khatmahs' && (
            <KhatmahList configured={isSupabaseConfigured} onOpen={openKhatmah} onToast={showToast} />
          )}
          {view === 'khatmah' && khatmahRef && (
            <KhatmahPage
              inviteRef={khatmahRef}
              configured={isSupabaseConfigured}
              onBack={() => navigate('khatmahs')}
              onHome={() => navigate('home')}
              onOpenSurah={(surah, ayah) => openSurah(surah, ayah)}
              onToast={showToast}
            />
          )}
          {view === 'feelings' && !feelingId && (
            <FeelingsHome onSelect={openFeeling} recent={recentFeelings} />
          )}
          {view === 'feelings' && feelingId && (
            <FeelingResults
              feelingId={feelingId}
              settings={settings}
              bookmarks={bookmarks}
              isOnline={isOnline}
              playing={audioSurah !== null && playingAyah !== null ? { surah: audioSurah, ayah: playingAyah } : null}
              isPlaying={isPlaying}
              onChooseAnother={chooseAnotherFeeling}
              onBackHome={() => navigate('home')}
              onReadInContext={openSurah}
              onPlayVerse={playVerse}
              onToggleBookmark={toggleBookmark}
              onSaveCollection={saveFeelingCollection}
              onSettingChange={updateSettings}
              onToast={showToast}
            />
          )}
          {view === 'reader' && (
            <Reader
              surahNumber={surahNumber}
              highlightAyah={highlightAyah}
              settings={settings}
              bookmarks={bookmarks}
              playingAyah={playingAyah}
              isPlaying={isPlaying}
              onSurahLoaded={handleSurahLoaded}
              onToggleBookmark={toggleBookmark}
              onPlayAyah={playAyah}
              onTogglePlayback={togglePlayback}
              onOpenSurah={(number) => openSurah(number)}
              onReadProgress={handleReadProgress}
              onToast={showToast}
              onSettingChange={updateSettings}
              surahs={surahs}
            />
          )}

          <footer className="site-footer">
            <span>نور · مستكشف القرآن</span>
            <span>
              {ui.home.madeBy} <strong>Dhia</strong>
            </span>
          </footer>
        </main>
      </div>

      <SearchOverlay
        open={searchOpen}
        surahs={surahs}
        onClose={() => setSearchOpen(false)}
        onOpenResult={(surah, ayah) => openSurah(surah, ayah)}
        onOpenSurah={(surah) => openSurah(surah)}
      />

      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onReset={() => setSettings(DEFAULT_SETTINGS)}
        onClose={() => setSettingsOpen(false)}
        onToast={showToast}
      />

      {updateRegistration && (
        <div className="update-banner" role="status" aria-live="polite">
          <span>يتوفر تحديث جديد لتطبيق نور.</span>
          <div className="update-banner-actions">
            <button className="update-banner-primary" onClick={() => applyServiceWorkerUpdate(updateRegistration)}>تحديث الآن</button>
            <button className="update-banner-secondary" onClick={() => setUpdateRegistration(null)}>لاحقاً</button>
          </div>
        </div>
      )}

      {audioSurah !== null && playingAyah !== null && (
        <AudioBar
          surahName={audioSurahName}
          ayah={playingAyah}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          reciter={settings.reciter}
          hasPrevious={!audioFromVerse && playingAyah > 1}
          hasNext={!audioFromVerse && playingAyah < (surahDetail?.number === audioSurah ? surahDetail.numberOfAyahs : 0)}
          onToggle={() => {
            const audio = audioRef.current
            if (!audio) return
            if (audio.paused) void audio.play().catch(() => setIsPlaying(false))
            else audio.pause()
          }}
          onPrevious={() => skipAyah(-1)}
          onNext={() => skipAyah(1)}
          onSeek={(time) => {
            if (audioRef.current) audioRef.current.currentTime = time
            setCurrentTime(time)
          }}
          onClose={stopAudio}
        />
      )}

      <PersonalKhatmahSheet
        open={personalKhatmahOpen}
        progress={readingProgressState}
        onClose={() => setPersonalKhatmahOpen(false)}
        onContinue={() => {
          setPersonalKhatmahOpen(false)
          openSurah(lastRead?.surah || 1, lastRead?.ayah)
        }}
        onStartKhatmah={startPersonalKhatmah}
        onCompleteKhatmah={completePersonalKhatmah}
        onAbandonKhatmah={abandonPersonalKhatmah}
      />

      <BottomNav
        view={view}
        onNavigate={navigate}
        onSettings={() => setSettingsOpen(true)}
        onOpenPrayerTimes={openPrayerTimes}
      />

      {toast && <div className="toast">{toast}</div>}

      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={handleAudioEnded}
      />
    </div>
  )
}
