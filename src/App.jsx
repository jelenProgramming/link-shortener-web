import { useEffect, useRef, useState } from 'react'
import { listLinks, createLink, linkStats, deleteLink, retargetLink, logout as apiLogout, me, token } from './api'
import Auth from './components/Auth'
import CreateForm from './components/CreateForm'
import LinkRow from './components/LinkRow'
import Stats from './components/Stats'

const STRINGS = {
  en: {
    tagline: 'Shorten a URL, then watch the clicks roll in.',
    yourLinks: 'Your links',
    sortNewest: 'newest',
    sortClicks: 'most clicked',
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
    deleteConfirm: 'delete?',
    pointsTo: 'Points to',
    save: 'Save',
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
    sortNewest: 'neueste',
    sortClicks: 'meiste Klicks',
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
    deleteConfirm: 'löschen?',
    pointsTo: 'Zeigt auf',
    save: 'Speichern',
    loadingStats: 'Lade Statistiken...',
    totalClicks: 'Klicks gesamt',
    last30: 'Klicks | letzte 30 Tage',
    topReferrers: 'Top-Referrer',
    recentClicks: 'Letzte Klicks',
    nothingYet: 'Noch nichts.',
    noClicks30: 'Noch keine Klicks in den letzten 30 Tagen.',
    justNow: 'gerade eben',
    ago: 'vor ',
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
    sortNewest: 'najnovejše',
    sortClicks: 'največ klikov',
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
    deleteConfirm: 'izbrišem?',
    pointsTo: 'Kaže na',
    save: 'Shrani',
    loadingStats: 'Nalaganje statistike...',
    totalClicks: 'skupno klikov',
    last30: 'Kliki | zadnjih 30 dni',
    topReferrers: 'Glavni viri',
    recentClicks: 'Nedavni kliki',
    nothingYet: 'Še nič.',
    noClicks30: 'V zadnjih 30 dneh še ni klikov.',
    justNow: 'pravkar',
    ago: 'pred ',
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
    const saved = window.localStorage.getItem('linkshort:lang')
    return Object.hasOwn(STRINGS, saved) ? saved : 'en'
  } catch {
    return 'en'
  }
}

export default function App() {
  const [lang, setLang] = useState(loadLang)
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(() => token.get() !== null) //no saved token, nothing to wait for
  const [links, setLinks] = useState([])
  const [selected, setSelected] = useState(null)
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [error, setError] = useState('')
  const [byClicks, setByClicks] = useState(false)
  const latestSlug = useRef(null) //clicking fast, an older stats reply can land after a newer one
  const latestRefresh = useRef(0) //same for the list, two quick deletes fire two refreshes

  const t = STRINGS[lang]
  const shownLinks = byClicks ? links.toSorted((a, b) => b.clicks - a.clicks) : links //api already sends newest first

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  function switchLang(next) {
    setLang(next)
    try {
      window.localStorage.setItem('linkshort:lang', next)
    } catch {
      /* storage unavailable */
    }
  }

  function refresh() {
    //promise chain, not await: setState only runs in callbacks, so the effect below is lint-clean
    const call = ++latestRefresh.current
    return listLinks()
      .then((list) => {
        if (call !== latestRefresh.current) return
        setLinks(list)
        setError('')
      })
      .catch((err) => {
        if (call !== latestRefresh.current) return
        if (!token.get()) return clear_session() //token expired, api.js dropped it on the 401
        setError(`${t.apiError} (${err.message})`)
      })
  }

  function clear_session() {
    latestRefresh.current++ //a list reply still in flight belongs to the old session
    setUser(null)
    setLinks([])
    setSelected(null)
    setStats(null)
  }

  useEffect(() => {
    if (!token.get()) return
    me()
      .then(setUser)
      .catch(() => {}) //api.js already drops the token on 401, a cold or down api shouldn't log you out
      .finally(() => setBooting(false))
  }, [])

  useEffect(() => {
    if (user) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function handleLogout() {
    try {
      await apiLogout()
    } catch {
      /* ignore, we're clearing the token either way */
    }
    token.clear()
    clear_session()
  }

  async function handleCreate(url, slug) {
    const created = await createLink(url, slug)
    await refresh()
    selectLink(created.slug)
  }

  async function selectLink(slug) {
    let linkStatsReply = null
    latestSlug.current = slug
    setSelected(slug)
    setStatsLoading(true)
    setStats(null)
    try {
      linkStatsReply = await linkStats(slug)
    } catch {
      /* panel stays empty */
    }
    if (latestSlug.current !== slug) return
    setStats(linkStatsReply)
    setStatsLoading(false)
  }

  async function handleRetarget(slug, url) { //errors go back to the form, it shows them next to the input
    const link = await retargetLink(slug, url)
    setStats((current) => current && current.link.slug === slug ? { ...current, link } : current)
    refresh()
  }

  async function handleDelete(slug) {
    try {
      await deleteLink(slug)
    } catch (err) {
      return setError(err.message)
    }
    if (selected === slug) {
      setSelected(null)
      setStats(null)
    }
    refresh()
  }

  const langToggle = (
    <div className="langToggle" role="group" aria-label="Language">
      {Object.keys(STRINGS).map((code) => (
        <button
          key={code}
          type="button"
          className={lang === code ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
          onClick={() => switchLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )

  if (booting) {
    return <div className="boot">{t.booting}</div>
  }

  if (!user) {
    return (
      <div className="app app--auth">
        <div className="mastheadTop mastheadTop--auth">{langToggle}</div>
        <Auth onAuthed={setUser} t={t} />
      </div>
    )
  }

  return (
    <div className="app">
      <header className="masthead">
        <div className="mastheadTop">
          <div className="brand">
            <span className="brand__name">Shortify</span>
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
          <div className="list__head">
            {t.yourLinks}
            <button type="button" className="list__sort" onClick={() => setByClicks(!byClicks)}>
              {byClicks ? t.sortClicks : t.sortNewest}
            </button>
          </div>
          {links.length === 0 && !error && (
            <div className="list__empty">{t.noLinks}</div>
          )}
          {shownLinks.map((link) => (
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
            <Stats data={stats} loading={statsLoading} onRetarget={handleRetarget} t={t} lang={lang} />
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
