import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Church,
  Clock3,
  Heart,
  MapPin,
  Menu,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { eventData } from './data/eventData'

type DateParts = { year: number; month: number; day: number }
type CountdownState =
  | { kind: 'counting'; days: number; hours: number; minutes: number; seconds: number }
  | { kind: 'today' }
  | { kind: 'past' }
function parseEventDate(date: string): DateParts {
  const [year, month, day] = date.split('-').map(Number)
  return { year, month, day }
}

function zonedDateTimeToUtc(date: DateParts, hour: number, minute: number, timeZone: string) {
  const desiredUtc = Date.UTC(date.year, date.month - 1, date.day, hour, minute)
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })

  const getOffset = (timestamp: number) => {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
    )
    const localAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    )
    return localAsUtc - timestamp
  }

  let timestamp = desiredUtc
  timestamp = desiredUtc - getOffset(timestamp)
  return desiredUtc - getOffset(timestamp)
}

function getCountdown(now: number): CountdownState {
  const date = parseEventDate(eventData.date)
  const ceremonyAt = zonedDateTimeToUtc(
    date,
    eventData.ceremonyHour,
    eventData.ceremonyMinute,
    eventData.timeZone,
  )
  const eventDayStart = zonedDateTimeToUtc(date, 0, 0, eventData.timeZone)
  const nextDay = new Date(Date.UTC(date.year, date.month - 1, date.day + 1))
  const nextDate = {
    year: nextDay.getUTCFullYear(),
    month: nextDay.getUTCMonth() + 1,
    day: nextDay.getUTCDate(),
  }
  const followingDayStart = zonedDateTimeToUtc(nextDate, 0, 0, eventData.timeZone)

  if (now >= eventDayStart && now < followingDayStart) return { kind: 'today' }
  if (now >= followingDayStart) return { kind: 'past' }

  const remaining = ceremonyAt - now
  const days = Math.floor(remaining / 86_400_000)
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000)
  const minutes = Math.floor((remaining % 3_600_000) / 60_000)
  const seconds = Math.floor((remaining % 60_000) / 1_000)
  return { kind: 'counting', days, hours, minutes, seconds }
}

function useCountdown() {
  const [countdown, setCountdown] = useState<CountdownState>(() => getCountdown(Date.now()))

  useEffect(() => {
    const update = () => setCountdown(getCountdown(Date.now()))
    const interval = window.setInterval(update, 1000)
    return () => window.clearInterval(interval)
  }, [])

  return countdown
}

function useRevealSections() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.reveal')
    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [
    ['The day', '#details'],
    ['Our program', '#program'],
    ['Godparents', '#godparents'],
    ['Memories', '#gallery'],
    ['RSVP', '#rsvp'],
  ]

  return (
    <header className="site-header">
      <a className="brand-mark" href="#home" aria-label={`${eventData.babyName} invitation home`}>
        <span className="brand-initial">R</span>
        <span className="brand-name">Rya Amira</span>
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenuOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <img
        className="hero-photo"
        src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=2200&q=88"
        alt="A family gathered close in a quiet, sunlit moment"
      />
      <div className="hero-wash" />
      <div className="hero-frame" aria-hidden="true" />
      <div className="hero-botanical botanical-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-botanical botanical-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-content">
        <p className="eyebrow hero-eyebrow">A special day to celebrate</p>
        <span className="hero-rule" aria-hidden="true"><span /></span>
        <h1 id="hero-title">The Christening of</h1>
        <p className="hero-name">{eventData.babyName}</p>
        <p className="hero-date">{eventData.dateLabel}</p>
        <p className="hero-message">
          With grateful hearts, we invite you to celebrate a beautiful beginning and share in this special blessing.
        </p>
        <a className="button button-sage" href="#details">
          View invitation <ArrowDown size={16} strokeWidth={1.6} />
        </a>
      </div>
      <a className="scroll-cue" href="#welcome" aria-label="Scroll to welcome message">
        <span>Scroll to discover</span><ArrowDown size={14} />
      </a>
    </section>
  )
}

function SectionHeading({ eyebrow, title, italic = false }: { eyebrow?: string; title: string; italic?: boolean }) {
  return (
    <div className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <span className="heading-ornament" aria-hidden="true"><span /></span>
      <h2 className={italic ? 'italic-heading' : ''}>{title}</h2>
    </div>
  )
}

function Welcome() {
  return (
    <section className="welcome section-pad" id="welcome">
      <div className="welcome-content reveal">
        <Heart className="welcome-heart" size={19} strokeWidth={1.2} aria-hidden="true" />
        <SectionHeading eyebrow="A note from our family" title="A little blessing, a lifetime of love" italic />
        <p className="welcome-copy">{eventData.welcomeMessage}</p>
        <p className="signature">With love, <span>{eventData.parents.join(' & ')}</span></p>
      </div>
      <div className="welcome-side-note" aria-hidden="true">
        <span className="side-line" />
        <span>12 · 12 · 26</span>
      </div>
    </section>
  )
}

function EventDetails() {
  const facts = [
    { icon: <CalendarDays />, label: 'The occasion', value: eventData.eventTitle },
    { icon: <Clock3 />, label: 'The time', value: eventData.ceremonyTime },
    { icon: <Church />, label: 'The church', value: eventData.church },
    { icon: <MapPin />, label: 'The place', value: eventData.churchAddress },
  ]

  return (
    <section className="details section-pad" id="details">
      <div className="section-inner">
        <div className="details-intro reveal">
          <SectionHeading eyebrow="Please join us" title="The day, at a glance" />
          <p>One day, one blessing, and all the people we love most.</p>
        </div>
        <div className="details-layout reveal">
          <div className="details-facts">
            {facts.map(({ icon, label, value }) => (
              <div className="detail-fact" key={label}>
                <span className="detail-icon">{icon}</span>
                <div><p className="detail-label">{label}</p><p className="detail-value">{value}</p></div>
              </div>
            ))}
            <div className="detail-date-block">
              <span className="detail-label">Save the date</span>
              <strong>{eventData.dateLabel}</strong>
              <span className="weekday">Saturday</span>
            </div>
          </div>
          <div className="venue-list">
            <article className="venue-entry">
              <div className="venue-heading"><Church size={18} /><h3>Ceremony</h3></div>
              <p className="venue-name">{eventData.church}</p>
              <p className="venue-address">{eventData.churchAddress}</p>
              <a className="text-link" href={eventData.churchMapsUrl} target="_blank" rel="noreferrer">
                Get directions <ArrowRight size={14} />
              </a>
            </article>
            <article className="venue-entry">
              <div className="venue-heading"><UtensilsCrossed size={18} /><h3>Reception</h3></div>
              <p className="venue-name">{eventData.reception}</p>
              <p className="venue-address">{eventData.receptionAddress}</p>
              <a className="text-link" href={eventData.receptionMapsUrl} target="_blank" rel="noreferrer">
                Get directions <ArrowRight size={14} />
              </a>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

function Countdown() {
  const countdown = useCountdown()
  const units = countdown.kind === 'counting'
    ? [
        ['Days', countdown.days],
        ['Hours', countdown.hours],
        ['Minutes', countdown.minutes],
        ['Seconds', countdown.seconds],
      ]
    : []

  return (
    <section className="countdown-band" aria-live="polite" aria-label="Countdown to the Christening">
      <div className="countdown-inner reveal">
        <p className="eyebrow">Until we gather</p>
        {countdown.kind === 'counting' ? (
          <div className="countdown-units">
            {units.map(([label, value]) => (
              <div className="countdown-unit" key={label}>
                <span className="countdown-number" key={value}>{String(value).padStart(2, '0')}</span>
                <span className="countdown-label">{label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="countdown-message">
            {countdown.kind === 'today'
              ? "Today is the special day! We can't wait to celebrate with you."
              : 'Thank you for celebrating this beautiful milestone with us.'}
          </p>
        )}
        <p className="countdown-date">{eventData.dateLabel} <span>·</span> {eventData.ceremonyTime} PHT</p>
      </div>
    </section>
  )
}

function EventProgram() {
  return (
    <section className="program section-pad" id="program">
      <div className="program-inner">
        <div className="program-heading reveal">
          <SectionHeading eyebrow="A day to remember" title="Together, through the day" italic />
          <p>The moments we look forward to sharing with you.</p>
        </div>
        <ol className="timeline reveal">
          {eventData.program.map((item, index) => (
            <li className="timeline-item" key={`${item.title}-${index}`}>
              <span className="timeline-time">{item.time}</span>
              <span className="timeline-marker" aria-hidden="true" />
              <span className="timeline-title">{item.title}</span>
            </li>
          ))}
        </ol>
        <p className="program-note">Schedule is a guide and may be updated closer to the day.</p>
      </div>
    </section>
  )
}

function Godparents() {
  return (
    <section className="godparents section-pad" id="godparents">
      <div className="godparents-inner reveal">
        <SectionHeading eyebrow="Chosen with love" title="To Our Dear Godparents" italic />
        <p className="godparents-copy">{eventData.godparentMessage}</p>
        <div className="godparent-groups">
          <div className="godparent-group">
            <h3>Ninongs</h3>
            <div className="godparent-names">
              {eventData.ninongs.map((name, index) => <p key={`${name}-${index}`}>{name}</p>)}
            </div>
          </div>
          <span className="godparent-divider" aria-hidden="true"><Heart size={16} /></span>
          <div className="godparent-group">
            <h3>Ninangs</h3>
            <div className="godparent-names">
              {eventData.ninangs.map((name, index) => <p key={`${name}-${index}`}>{name}</p>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Gallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const photos = eventData.gallery

  useEffect(() => {
    if (activeIndex === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null)
      if (event.key === 'ArrowRight') setActiveIndex((activeIndex + 1) % photos.length)
      if (event.key === 'ArrowLeft') setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
    }
    document.body.classList.add('lightbox-open')
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('lightbox-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, photos.length])

  const movePhoto = (direction: -1 | 1) => {
    setActiveIndex((index) => index === null ? null : (index + direction + photos.length) % photos.length)
  }

  return (
    <section className="gallery section-pad" id="gallery">
      <div className="gallery-inner">
        <div className="gallery-heading reveal">
          <SectionHeading eyebrow="Little moments, held close" title="A few of our favourites" italic />
          <p>Some memories from the little life that fills ours.</p>
        </div>
        <div className="photo-masonry reveal">
          {photos.map((photo, index) => (
            <button
              type="button"
              className={`photo-tile ${photo.shape}`}
              key={photo.src}
              onClick={() => setActiveIndex(index)}
              aria-label={`Open photo ${index + 1}: ${photo.alt}`}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" />
              <span className="photo-number">0{index + 1}</span>
            </button>
          ))}
        </div>
      </div>
      {activeIndex !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo gallery" onClick={(event) => {
          if (event.target === event.currentTarget) setActiveIndex(null)
        }}>
          <button className="lightbox-close" type="button" onClick={() => setActiveIndex(null)} aria-label="Close photo"><X /></button>
          <button className="lightbox-arrow lightbox-prev" type="button" onClick={() => movePhoto(-1)} aria-label="Previous photo"><ArrowLeft /></button>
          <figure className="lightbox-figure">
            <img src={photos[activeIndex].src} alt={photos[activeIndex].alt} />
            <figcaption>{photos[activeIndex].alt}<span>{activeIndex + 1} / {photos.length}</span></figcaption>
          </figure>
          <button className="lightbox-arrow lightbox-next" type="button" onClick={() => movePhoto(1)} aria-label="Next photo"><ArrowRight /></button>
        </div>
      )}
    </section>
  )
}

function Footer() {
  return (
    <footer className="closing" id="closing">
      <div className="closing-content reveal">
        <span className="closing-heart"><Heart size={17} strokeWidth={1.2} /></span>
        <p className="closing-message">Your presence is the greatest gift we could receive. Thank you for being part of our little one's special day.</p>
        <p className="closing-signoff">With love,<br /><span>The Family</span></p>
        <span className="footer-rule" aria-hidden="true" />
        <p className="footer-name">{eventData.babyName}</p>
        <p className="footer-date">{eventData.dateLabel}</p>
      </div>
      <p className="footer-bottom">Made with love for a day we will always remember</p>
    </footer>
  )
}

function InvitationEntrance({ opening, onOpen, onComplete }: { opening: boolean; onOpen: () => void; onComplete: () => void }) {
  const [artworkLoaded, setArtworkLoaded] = useState(false)
  const reducedMotion = useReducedMotion()
  const envelopeTransition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.9, ease: [0.22, 0.72, 0.2, 1] as const }

  return (
    <motion.section
      className={`entrance-overlay${opening ? ' is-opening' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="entrance-title"
      initial={{ opacity: 1 }}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.55, delay: opening && !reducedMotion ? 1.85 : 0, ease: [0.4, 0, 1, 1] }}
      onAnimationComplete={() => { if (opening) onComplete() }}
    >
      <div className="entrance-frame" aria-hidden="true" />
      <div className="entrance-botanical entrance-botanical-left" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="entrance-botanical entrance-botanical-right" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="entrance-content">
        <p className="eyebrow">A little invitation</p>
        <h1 id="entrance-title">You Have Received an Invitation</h1>
        <p className="entrance-intro">We saved a little something just for you.</p>
        <div className="envelope-scene">
          <motion.button
            className="envelope-button"
            type="button"
            onClick={onOpen}
            disabled={opening}
            animate={opening ? 'open' : 'closed'}
            aria-label={`Open the invitation to ${eventData.babyName}'s Christening`}
          >
            <span className="envelope-back" />
            <motion.span
              className={`envelope-letter${artworkLoaded ? ' has-artwork' : ''}`}
              variants={{
                closed: { opacity: 0, y: '31%', scale: 0.96, zIndex: 2 },
                open: {
                  opacity: 1,
                  y: '-78%',
                  scale: 1.025,
                  zIndex: 6,
                  transition: { opacity: { duration: 0.25, delay: reducedMotion ? 0 : 0.36 }, y: { ...envelopeTransition, delay: reducedMotion ? 0 : 0.38 }, scale: { ...envelopeTransition, delay: reducedMotion ? 0 : 0.38 }, zIndex: { duration: 0, delay: reducedMotion ? 0 : 0.78 } },
                },
              }}
            >
              <img
                className="letter-artwork"
                src={eventData.invitationArtwork}
                alt="Baptism artwork with a baby, flowers, and a cross"
                onLoad={() => setArtworkLoaded(true)}
                onError={(event) => { event.currentTarget.hidden = true }}
              />
              <span className="letter-copy">
                <span className="letter-eyebrow">You are warmly invited to</span>
                <span className="letter-title">The Christening of</span>
                <span className="letter-name">{eventData.babyName}</span>
                <span className="letter-rule" />
                <span className="letter-date">{eventData.dateLabel}</span>
                <span className="letter-venue">{eventData.ceremonyTime} · {eventData.church}</span>
              </span>
            </motion.span>
            <span className="envelope-fold envelope-fold-left" />
            <span className="envelope-fold envelope-fold-right" />
            <span className="envelope-pocket" />
            <motion.span className="envelope-flap" variants={{ closed: { rotateX: 0 }, open: { rotateX: -180 } }} transition={envelopeTransition} />
            <motion.span
              className="envelope-seal"
              aria-hidden="true"
              variants={{
                closed: { opacity: 1, x: '-50%', y: '-50%', scale: 1 },
                open: { opacity: 0, x: '-50%', y: '-50%', scale: 0.65, transition: { duration: reducedMotion ? 0.01 : 0.3 } },
              }}
            >✝</motion.span>
          </motion.button>
        </div>
        <p className="entrance-prompt" aria-live="polite">
          {opening ? 'With love, the family' : 'Click to Open'}
        </p>
      </div>
    </motion.section>
  )
}

export default function Invitation() {
  useRevealSections()
  const [entranceState, setEntranceState] = useState<'closed' | 'opening' | 'entered'>('closed')

  useEffect(() => {
    if (entranceState === 'entered') return
    document.body.classList.add('entrance-active')
    return () => document.body.classList.remove('entrance-active')
  }, [entranceState])

  useEffect(() => {
    if (entranceState === 'entered') window.scrollTo(0, 0)
  }, [entranceState])

  return (
    <>
      {entranceState !== 'entered' && (
        <InvitationEntrance
          opening={entranceState === 'opening'}
          onOpen={() => setEntranceState('opening')}
          onComplete={() => setEntranceState('entered')}
        />
      )}
      <div
        className="invitation-site"
        aria-hidden={entranceState !== 'entered'}
        inert={entranceState !== 'entered'}
      >
        <Navbar />
        <main>
          <Hero />
          <Welcome />
          <EventDetails />
          <Countdown />
          <EventProgram />
          <Godparents />
          <Gallery />
        </main>
        <Footer />
      </div>
    </>
  )
}
