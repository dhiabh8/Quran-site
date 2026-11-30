import { Clock3, CloudSun, MapPin, MoonStar, Navigation, Sun, Sunrise, Sunset } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { formatCount, ui } from '../lib/i18n'
import { useStoredState } from '../lib/useStoredState'

interface PrayerTimings {
  Fajr: string
  Sunrise: string
  Dhuhr: string
  Asr: string
  Maghrib: string
  Isha: string
}

type PrayerKey = keyof PrayerTimings

interface AladhanResponse {
  code: number
  data?: {
    timings: PrayerTimings
    date: {
      hijri: {
        day: string
        month: { en: string; ar?: string }
        year: string
      }
    }
  }
}

interface PrayerRow {
  id: PrayerKey
  name: string
  time: string
  icon: typeof Sun
}

interface CityOption {
  label: string
  aliases: string[]
}

type PrayerLocation =
  | { kind: 'address'; value: string }
  | { kind: 'coords'; latitude: number; longitude: number; label: string }

const DEFAULT_LOCATION: PrayerLocation = { kind: 'address', value: 'مكة المكرمة' }

// Existing city data, with Arabic labels first and English aliases kept for search.
const CITY_OPTIONS: CityOption[] = [
  { label: 'مكة المكرمة', aliases: ['Makkah', 'Mecca'] },
  { label: 'المدينة المنورة', aliases: ['Madinah', 'Medina'] },
  { label: 'الرياض', aliases: ['Riyadh'] },
  { label: 'القاهرة', aliases: ['Cairo'] },
  { label: 'دبي', aliases: ['Dubai'] },
  { label: 'الدار البيضاء', aliases: ['Casablanca'] },
  { label: 'الجزائر', aliases: ['Algiers'] },
  { label: 'تونس', aliases: ['Tunis'] },
  { label: 'عمّان', aliases: ['Amman'] },
  { label: 'إسطنبول', aliases: ['Istanbul'] },
  { label: 'لندن', aliases: ['London'] },
  { label: 'نيويورك', aliases: ['New York'] },
]

const PRAYER_NAMES: Record<PrayerKey, string> = {
  Fajr: ui.prayer.fajr,
  Sunrise: ui.prayer.sunrise,
  Dhuhr: ui.prayer.dhuhr,
  Asr: ui.prayer.asr,
  Maghrib: ui.prayer.maghrib,
  Isha: ui.prayer.isha,
}

function cleanTime(value: string) {
  return value.split(' ')[0]?.slice(0, 5) ?? value
}

function toMinutes(value: string) {
  const [hours, minutes] = cleanTime(value).split(':').map(Number)
  return hours * 60 + minutes
}

function formatNow(date: Date) {
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    hour: '2-digit',
    minute: '2-digit',
    numberingSystem: 'latn',
  }).format(date)
}

export function PrayerTimesCard() {
  const [location, setLocation] = useStoredState<PrayerLocation>('noor.prayer.location', DEFAULT_LOCATION)
  const [addressInput, setAddressInput] = useState(() =>
    location.kind === 'address' ? location.value : location.label,
  )
  const [cityOpen, setCityOpen] = useState(false)
  const [timings, setTimings] = useState<PrayerTimings | null>(null)
  const [hijri, setHijri] = useState('')
  const [locationLabel, setLocationLabel] = useState(location.kind === 'address' ? location.value : location.label)
  const [loading, setLoading] = useState(true)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [now, setNow] = useState(() => new Date())
  const requestRef = useRef(0)
  const cityBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!cityOpen) return
    const handleOutside = (event: PointerEvent) => {
      if (!cityBoxRef.current?.contains(event.target as Node)) setCityOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [cityOpen])

  const filteredCities = useMemo(() => {
    const query = addressInput.trim().toLowerCase()
    if (!query) return CITY_OPTIONS
    return CITY_OPTIONS.filter(
      (city) =>
        city.label.includes(addressInput.trim()) ||
        city.aliases.some((alias) => alias.toLowerCase().includes(query)),
    )
  }, [addressInput])

  const loadTimings = useCallback(async (target: PrayerLocation) => {
    const request = ++requestRef.current
    setLoading(true)
    setError('')

    const params = new URLSearchParams({ method: '2' })
    let endpoint = 'timingsByAddress'
    let label = target.kind === 'address' ? target.value.trim() : target.label

    if (target.kind === 'coords') {
      endpoint = 'timings'
      params.set('latitude', String(target.latitude))
      params.set('longitude', String(target.longitude))
    } else {
      const value = target.value.trim() || 'مكة المكرمة'
      params.set('address', value)
      label = value
    }

    try {
      const response = await fetch(`https://api.aladhan.com/v1/${endpoint}?${params.toString()}`)
      if (!response.ok) throw new Error('request failed')
      const json = (await response.json()) as AladhanResponse
      if (request !== requestRef.current) return
      if (json.code !== 200 || !json.data) throw new Error('invalid response')

      setTimings(json.data.timings)
      const month = json.data.date.hijri.month.ar || json.data.date.hijri.month.en
      setHijri(
        `${formatCount(Number(json.data.date.hijri.day))} ${month} ${formatCount(Number(json.data.date.hijri.year))} ${ui.prayer.ah}`,
      )
      setLocationLabel(label)
      setAddressInput(label)
    } catch {
      if (request === requestRef.current) {
        setTimings(null)
        setError(ui.prayer.error)
      }
    } finally {
      if (request === requestRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTimings(location)
  }, [loadTimings, location])

  const selectCity = (city: CityOption) => {
    setStatus('')
    setCityOpen(false)
    setAddressInput(city.label)
    setLocation({ kind: 'address', value: city.label })
  }

  const handleAddressSubmit = (event: FormEvent) => {
    event.preventDefault()
    setCityOpen(false)
    const value = addressInput.trim()
    if (!value) {
      setError(ui.prayer.empty)
      return
    }
    setStatus('')
    setLocation({ kind: 'address', value })
  }

  const handleLocate = () => {
    if (!('geolocation' in navigator)) {
      setStatus(ui.prayer.locationDenied)
      setLocation(DEFAULT_LOCATION)
      return
    }
    setLocating(true)
    setError('')
    setStatus('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        setLocation({
          kind: 'coords',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          label: ui.prayer.useLocation,
        })
      },
      () => {
        setLocating(false)
        setStatus(ui.prayer.locationDenied)
        setLocation(DEFAULT_LOCATION)
      },
      { timeout: 8000, maximumAge: 600_000 },
    )
  }

  const prayers = useMemo<PrayerRow[]>(() => {
    if (!timings) return []
    return [
      { id: 'Fajr', name: PRAYER_NAMES.Fajr, time: cleanTime(timings.Fajr), icon: CloudSun },
      { id: 'Sunrise', name: PRAYER_NAMES.Sunrise, time: cleanTime(timings.Sunrise), icon: Sunrise },
      { id: 'Dhuhr', name: PRAYER_NAMES.Dhuhr, time: cleanTime(timings.Dhuhr), icon: Sun },
      { id: 'Asr', name: PRAYER_NAMES.Asr, time: cleanTime(timings.Asr), icon: Sun },
      { id: 'Maghrib', name: PRAYER_NAMES.Maghrib, time: cleanTime(timings.Maghrib), icon: Sunset },
      { id: 'Isha', name: PRAYER_NAMES.Isha, time: cleanTime(timings.Isha), icon: MoonStar },
    ]
  }, [timings])

  const nextPrayer = useMemo(() => {
    if (prayers.length === 0) return null
    const currentMinutes = now.getHours() * 60 + now.getMinutes()
    const upcoming = prayers.find(
      (prayer) => prayer.id !== 'Sunrise' && toMinutes(prayer.time) > currentMinutes,
    )
    return upcoming ?? prayers.find((prayer) => prayer.id === 'Fajr') ?? prayers[0]
  }, [prayers, now])

  return (
    <section className="prayer-times-card" aria-labelledby="prayer-heading">
      <div className="prayer-times-head">
        <div>
          <span className="section-kicker">
            <Clock3 size={13} /> {ui.prayer.kicker}
          </span>
          <h2 id="prayer-heading" dir="rtl" lang="ar">{ui.prayer.title}</h2>
          <p className="prayer-times-subtitle" dir="rtl" lang="ar">
            <MapPin size={14} />
            <span>{locationLabel}</span>
            {hijri && <span className="prayer-times-dot">·</span>}
            {hijri && <span>{hijri}</span>}
          </p>
        </div>
        <div className="prayer-times-current">
          <span className="prayer-times-current-label">
            <Clock3 size={14} /> {ui.prayer.localTime}
          </span>
          <strong dir="ltr">{formatNow(now)}</strong>
          {nextPrayer && (
            <span dir="rtl" lang="ar">
              {ui.prayer.next}: {nextPrayer.name} <b dir="ltr">{nextPrayer.time}</b>
            </span>
          )}
        </div>
      </div>

      <form className="prayer-location-form" onSubmit={handleAddressSubmit}>
        <label htmlFor="prayer-city" dir="rtl" lang="ar">{ui.prayer.cityLabel}</label>
        <div className="prayer-location-row" ref={cityBoxRef}>
          <div className="prayer-city-field">
            <input
              id="prayer-city"
              value={addressInput}
              onChange={(event) => {
                setAddressInput(event.target.value)
                setCityOpen(true)
              }}
              onFocus={() => setCityOpen(true)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setCityOpen(false)
              }}
              placeholder={ui.prayer.cityPlaceholder}
              autoComplete="off"
              dir="auto"
              aria-expanded={cityOpen}
              aria-controls="prayer-city-options"
            />
            {cityOpen && (
              <div className="prayer-city-menu" id="prayer-city-options" role="listbox" dir="rtl" lang="ar">
                {filteredCities.length === 0 ? (
                  <p className="prayer-city-empty">{ui.prayer.cityNoMatch}</p>
                ) : (
                  filteredCities.map((city) => (
                    <button
                      key={city.label}
                      type="button"
                      role="option"
                      aria-selected={addressInput === city.label}
                      onClick={() => selectCity(city)}
                      onPointerDown={(event) => event.preventDefault()}
                    >
                      {city.label}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <button className="prayer-submit" type="submit" dir="rtl" lang="ar">{ui.prayer.showTimes}</button>
          <button
            className="prayer-locate"
            type="button"
            onClick={handleLocate}
            disabled={locating}
            aria-label={ui.prayer.useLocation}
            dir="rtl"
            lang="ar"
          >
            <Navigation size={16} />
            {locating ? ui.prayer.locating : ui.prayer.useLocation}
          </button>
        </div>
      </form>

      {status && <div className="prayer-times-status prayer-times-status--notice" role="status">{status}</div>}
      {error && <div className="prayer-times-status" role="alert">{error}</div>}

      {loading ? (
        <div className="prayer-times-grid" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="prayer-time-item prayer-time-item--skeleton">
              <div className="skeleton-line w40" />
              <div className="skeleton-line w50" />
            </div>
          ))}
        </div>
      ) : !error && (
        <div className="prayer-times-grid">
          {prayers.map((prayer) => {
            const Icon = prayer.icon
            const active = nextPrayer?.id === prayer.id
            return (
              <div key={prayer.id} className={`prayer-time-item ${active ? 'prayer-time-item--active' : ''}`}>
                <div className="prayer-time-name">
                  <span className="prayer-time-icon"><Icon size={15} /></span>
                  <span>{prayer.name}</span>
                </div>
                <strong dir="ltr">{prayer.time}</strong>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
