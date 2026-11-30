import { ArrowLeft, Users } from 'lucide-react'
import { ui } from '../../lib/i18n'
import './khatmah.css'

interface KhatmahHomeProps {
  configured: boolean
  onOpen: () => void
}

export function KhatmahHome({ configured, onOpen }: KhatmahHomeProps) {
  return (
    <section className="khatmah-teaser" aria-labelledby="khatmah-home-heading">
      <div className="khatmah-teaser-copy">
        <span className="section-kicker">
          <Users size={13} /> {ui.khatmahTeaser.kicker}
        </span>
        <h2 id="khatmah-home-heading" dir="rtl" lang="ar">
          {ui.khatmahTeaser.title}
        </h2>
        <p className="khatmah-teaser-text" dir="rtl" lang="ar">
          {ui.khatmahTeaser.description}
        </p>
        {!configured && (
          <p className="khatmah-setup-note" dir="rtl">
            {ui.khatmahTeaser.setup} (<code>SUPABASE_SETUP.md</code>)
          </p>
        )}
      </div>
      <button className="khatmah-teaser-action" onClick={onOpen}>
        <span>{configured ? ui.khatmahTeaser.open : ui.khatmahTeaser.setupAction}</span>
        <ArrowLeft size={18} aria-hidden="true" />
      </button>
    </section>
  )
}
