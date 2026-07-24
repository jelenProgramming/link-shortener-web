import { useEffect, useState } from 'react'
import { listLinks, createLink, linkStats, deleteLink, logout as apiLogout, me, token } from './api'
import Auth from './components/Auth'
import CreateForm from './components/CreateForm'
import LinkRow from './components/LinkRow'
import Stats from './components/Stats'

const STRINGS = {
  en: {
    tagline: 'Shorten a URL, then watch the clicks roll in.',
    yourLinks: 'Your links',
    noLinks: 'No links yet. Shorten one above.',
    pickLink: 'Pick a link to see its analytics.',
    footer: 'Laravel API + React | short links resolve on the API host',
    apiError: "Can't reach the API. Is the Laravel server running?",
    shorten: 'Shorten',
    shortening: 'Shortening...',
    urlPlaceholder: 'https://your-long-url.com/goes/here',
    slugHint: 'optional custom slug',
    slugPlaceholder: 'my-link',
    copy: 'copy',
    copied: 'copied',
    clicks: 'clicks',
    deleteTitle: 'Delete',
    loadingStats: 'Loading stats...',
    totalClicks: 'total clicks',
    last30: 'Clicks | last 30 days',
    topReferrers: 'Top referrers',
    recentClicks: 'Recent clicks',
    nothingYet: 'Nothing yet.',
    noClicks30: 'No clicks in the last 30 days yet.',
    justNow: 'just now',
    minAgo: 'm ago',
    hourAgo: 'h ago',
    dayAgo: 'd ago',
    authTag: 'Log in to shorten links and see your click analytics.',
    logIn: 'Log in',
    signUp: 'Sign up',
    namePlaceholder: 'Your name',
    emailPlaceholder: 'Email',
    passwordPlaceholder: 'Password',
    pleaseWait: 'Please wait...',
    createAccount: 'Create account',
    logOut: 'Log out',
    booting: 'Loading...',
  },
  de: {
    tagline: 'URL kürzen und zusehen, wie die Klicks reinkommen.',
    yourLinks: 'Deine Links',
    noLinks: 'Noch keine Links. Kürze oben einen.',
    pickLink: 'Wähle einen Link, um seine Statistiken zu sehen.',
    footer: 'Laravel-API + React | Kurzlinks laufen über den API-Host',
    apiError: 'API nicht erreichbar. Läuft der Laravel-Server?',
    shorten: 'Kürzen',
    shortening: 'Kürze...',
    urlPlaceholder: 'https://deine-lange-url.com/geht/hier',
    slugHint: 'optionaler eigener Slug',
    slugPlaceholder: 'mein-link',
    copy: 'kopieren',
    copied: 'kopiert',
    clicks: 'Klicks',
    deleteTitle: 'Löschen',
    loadingStats: 'Lade Statistiken...',
    totalClicks: 'Klicks gesamt',
    last30: 'Klicks | letzte 30 Tage',
    topReferrers: 'Top-Referrer',
    recentClicks: 'Letzte Klicks',
    nothingYet: 'Noch nichts.',
    noClicks30: 'Noch keine Klicks in den letzten 30 Tagen.',
    justNow: 'gerade eben',
    minAgo: ' min',
    hourAgo: ' h',
    dayAgo: ' T',
    authTag: 'Melde dich an, um Links zu kürzen und deine Klick-Statistiken zu sehen.',
    logIn: 'Anmelden',
    signUp: 'Registrieren',
    namePlaceholder: 'Dein Name',
    emailPlaceholder: 'E-Mail',
    passwordPlaceholder: 'Passwort',
    pleaseWait: 'Einen Moment...',
    createAccount: 'Konto erstellen',
    logOut: 'Abmelden',
    booting: 'Lädt...',
  },
  sl: {
    tagline: 'Skrajšajte URL in glejte, kako se nabirajo kliki.',
    yourLinks: 'Vaše povezave',
    noLinks: 'Še ni povezav. Zgoraj skrajšajte eno.',
    pickLink: 'Izberite povezavo za prikaz statistike.',
    footer: 'Laravel API + React | kratke povezave se preusmerijo na gostitelju API',
    apiError: 'API ni dosegljiv. Ali strežnik Laravel teče?',
    shorten: 'Skrajšaj',
    shortening: 'Krajšanje...',
    urlPlaceholder: 'https://vasa-dolga-povezava.si/gre/sem',
    slugHint: 'neobvezna oznaka po meri',
    slugPlaceholder: 'moja-povezava',
    copy: 'kopiraj',
    copied: 'kopirano',
    clicks: 'klikov',
    deleteTitle: 'Izbriši',
    loadingStats: 'Nalaganje statistike...',
    totalClicks: 'skupno klikov',
    last30: 'Kliki | zadnjih 30 dni',
    topReferrers: 'Glavni viri',
    recentClicks: 'Nedavni kliki',
    nothingYet: 'Še nič.',
    noClicks30: 'V zadnjih 30 dneh še ni klikov.',
    justNow: 'pravkar',
    minAgo: ' min',
    hourAgo: ' h',
    dayAgo: ' d',
    authTag: 'Prijavite se za krajšanje povezav in ogled statistike klikov.',
    logIn: 'Prijava',
    signUp: 'Registracija',
    namePlaceholder: 'Vaše ime',
    emailPlaceholder: 'E-pošta',
    passwordPlaceholder: 'Geslo',
    pleaseWait: 'Trenutek...',
    createAccount: 'Ustvari račun',
    logOut: 'Odjava',
    booting: 'Nalaganje...',
  },
}

function loadLang() {
  try {
    const v = window.localStorage.getItem('linkshort:lang'); return v === 'de' || v === 'sl' ? v : 'en'
  } catch {
    return 'en'
  }
}

export default function App() {
  const [lang, setLang] = useState(loadLang)
  const [user, setUser] = useState(null)
  // only 'booting' if there is a token worth validating; no token means we
  // already know the answer and can render the login screen immediately
  const [booting, setBooting] = useState(() => Boolean(token.get()))
  const [links, setLinks] = useState([])
  const [selected, setSelected] = useState(null)
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [error, setError] = useState('')

  const t = STRINGS[lang]

  function switchLang(next) {
    setLang(next)
    document.documentElement.lang = next
    try {
      window.localStorage.setItem('linkshort:lang', next)
    } catch {
      // private mode: just don't persist
    }
  }

  function handleAuthed(u) {
    setUser(u)
    refresh()
  }

  async function refresh() {
    try {
      setLinks(await listLinks())
      setError('')
    } catch (err) {
      setError(`${t.apiError} (${err.message})`)
    }
  }

  useEffect(() => {
    if (!token.get()) return
    me()
      .then(handleAuthed)
      .catch(() => token.clear())
      .finally(() => setBooting(false))
    // runs once on mount: validate whatever token we booted with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleLogout() {
    try {
      await apiLogout()
    } catch {
      /* ignore, we're clearing the token either way */
    }
    token.clear()
    setUser(null)
    setLinks([])
    setSelected(null)
    setStats(null)
  }

  async function handleCreate(url, slug) {
    const created = await createLink(url, slug)
    await refresh()
    selectLink(created.slug)
  }

  async function selectLink(slug) {
    setSelected(slug)
    setStatsLoading(true)
    setStats(null)
    try {
      setStats(await linkStats(slug))
    } catch {
      setStats(null)
    } finally {
      setStatsLoading(false)
    }
  }

  async function handleDelete(slug) {
    await deleteLink(slug)
    if (selected === slug) {
      setSelected(null)
      setStats(null)
    }
    refresh()
  }

  const langToggle = (
    <div className="langToggle" role="group" aria-label="Language">
      <button
        type="button"
        className={lang === 'en' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
        onClick={() => switchLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === 'de' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
        onClick={() => switchLang('de')}
      >
        DE
      </button>
      <button
        type="button"
        className={lang === 'sl' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
        onClick={() => switchLang('sl')}
      >
        SL
      </button>
    </div>
  )

  if (booting) {
    return <div className="boot">{t.booting}</div>
  }

  if (!user) {
    return (
      <div className="app app--auth">
        <div className="mastheadTop mastheadTop--auth">{langToggle}</div>
        <Auth onAuthed={handleAuthed} t={t} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="masthead">
        <div className="mastheadTop">
          <div className="brand">
            <span className="brand__mark">-&gt;</span>
            <span className="brand__name">Linkshort</span>
          </div>
          <div className="masthead__actions">
            {langToggle}
            <button type="button" className="logoutBtn" onClick={handleLogout}>
              {t.logOut}
            </button>
          </div>
        </div>
        <p className="tagline">{t.tagline}</p>
      </header>

      <CreateForm onCreate={handleCreate} t={t} />

      {error && <div className="banner banner--error">{error}</div>}

      <div className="layout">
        <section className="list">
          <div className="list__head">{t.yourLinks}</div>
          {links.length === 0 && !error && (
            <div className="list__empty">{t.noLinks}</div>
          )}
          {links.map((link) => (
            <LinkRow
              key={link.slug}
              link={link}
              active={selected === link.slug}
              onSelect={selectLink}
              onDelete={handleDelete}
              t={t}
              lang={lang}
            />
          ))}
        </section>

        <section className="panel">
          {selected ? (
            <Stats data={stats} loading={statsLoading} t={t} />
          ) : (
            <div className="panel__empty">{t.pickLink}</div>
          )}
        </section>
      </div>

      <footer className="footer">
        <span>{t.footer}</span>
        <span className="footer__rights">© 2026 David Jelen | <a href="https://github.com/jelenProgramming" target="_blank" rel="noopener noreferrer">jelenProgramming</a></span>
      </footer>
    </div>
  )
}
