/**
 * Prayer-time requests are intentionally isolated from React so the card can
 * stay declarative and stale responses can be discarded reliably.
 */

export interface PrayerCity {
  id: string
  label: string
  city: string
  country: string
  countryLabel: string
  /** Aladhan method id. Undefined means "use Aladhan's own default". */
  method?: number
}

export interface PrayerTimings {
  Fajr: string
  Sunrise: string
  Dhuhr: string
  Asr: string
  Maghrib: string
  Isha: string
}

export interface PrayerHijri {
  day: string
  month: string
  year: string
}

export interface PrayerResult {
  timings: PrayerTimings
  hijri: PrayerHijri
}

export const PRAYER_CITIES: PrayerCity[] = [
  { id: 'tunis', label: 'تونس', city: 'Tunis', country: 'Tunisia', countryLabel: 'تونس', method: 3 },
  { id: 'sfax', label: 'صفاقس', city: 'Sfax', country: 'Tunisia', countryLabel: 'تونس', method: 3 },
  { id: 'sousse', label: 'سوسة', city: 'Sousse', country: 'Tunisia', countryLabel: 'تونس', method: 3 },
  { id: 'cairo', label: 'القاهرة', city: 'Cairo', country: 'Egypt', countryLabel: 'مصر', method: 5 },
  { id: 'riyadh', label: 'الرياض', city: 'Riyadh', country: 'Saudi Arabia', countryLabel: 'السعودية', method: 4 },
  { id: 'makkah', label: 'مكة المكرمة', city: 'Makkah', country: 'Saudi Arabia', countryLabel: 'السعودية', method: 4 },
  { id: 'istanbul', label: 'إسطنبول', city: 'Istanbul', country: 'Turkey', countryLabel: 'تركيا', method: 13 },
  { id: 'london', label: 'لندن', city: 'London', country: 'United Kingdom', countryLabel: 'المملكة المتحدة', method: 3 },
]

export const DEFAULT_PRAYER_CITY = PRAYER_CITIES.find((item) => item.id === 'makkah')!

export type PrayerRequest =
  | { kind: 'city'; city: PrayerCity }
  | { kind: 'coords'; latitude: number; longitude: number }

const TIMING_KEYS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const

interface AladhanResponse {
  code?: number
  status?: string
  data?: {
    timings?: Record<string, unknown>
    date?: {
      hijri?: {
        day?: unknown
        month?: { ar?: unknown; en?: unknown }
        year?: unknown
      }
    }
  }
}

function parseClock(value: unknown, key: string): string {
  if (typeof value !== 'string') throw new Error(`Invalid ${key} timing`)
  const match = /^(\d{1,2}):(\d{2})(?:\s|$)/.exec(value.trim())
  if (!match) throw new Error(`Invalid ${key} timing`)
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) throw new Error(`Invalid ${key} timing`)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function parseHijriPart(value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') throw new Error('Invalid Hijri date')
  return String(value).trim()
}

export function requestKey(request: PrayerRequest): string {
  if (request.kind === 'city') return `city:${request.city.id}:${request.city.method ?? 'default'}`
  return `coords:${request.latitude.toFixed(4)}:${request.longitude.toFixed(4)}`
}

export function requestUrl(request: PrayerRequest): string {
  const params = new URLSearchParams()
  if (request.kind === 'city') {
    params.set('city', request.city.city)
    params.set('country', request.city.country)
    if (request.city.method !== undefined) params.set('method', String(request.city.method))
    return `https://api.aladhan.com/v1/timingsByCity?${params.toString()}`
  }

  params.set('latitude', String(request.latitude))
  params.set('longitude', String(request.longitude))
  // No method is sent for coordinates: Aladhan's default is used and the UI
  // says so explicitly.
  return `https://api.aladhan.com/v1/timings?${params.toString()}`
}

export function parsePrayerResponse(json: unknown): PrayerResult {
  const response = json as AladhanResponse
  if (response.code !== 200 || !response.data?.timings || !response.data.date?.hijri) {
    throw new Error('Invalid prayer-times response')
  }

  const timings = {} as PrayerTimings
  for (const key of TIMING_KEYS) {
    timings[key] = parseClock(response.data.timings[key], key)
  }

  const hijriData = response.data.date.hijri
  const month = hijriData.month?.ar || hijriData.month?.en
  if (!month) throw new Error('Invalid Hijri month')

  return {
    timings,
    hijri: {
      day: parseHijriPart(hijriData.day),
      month: parseHijriPart(month),
      year: parseHijriPart(hijriData.year),
    },
  }
}

export async function fetchPrayerTimes(request: PrayerRequest, signal?: AbortSignal): Promise<PrayerResult> {
  const response = await fetch(requestUrl(request), { signal })
  if (!response.ok) throw new Error(`Prayer-times request failed (${response.status})`)
  return parsePrayerResponse(await response.json())
}

export function resolveCity(value: { id?: unknown } | null | undefined): PrayerCity {
  return PRAYER_CITIES.find((item) => item.id === value?.id) ?? DEFAULT_PRAYER_CITY
}
