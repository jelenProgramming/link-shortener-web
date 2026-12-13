import { useEffect, useState } from 'react'
import {
  listLinks,
  createLink,
  linkStats,
  deleteLink,
  logout,
  me,
  getToken,
  clearToken,
} from './api'
import { STRINGS } from './strings'
import Auth from './components/Auth'
import CreateForm from './components/CreateForm'
import LinkRow from './components/LinkRow'
import Stats from './components/Stats'

const LANGS = ['en', 'de', 'sl']
const LANG_KEY = 'linkshort:lang'

function loadLang() {
  let saved = null
  try {
    saved = localStorage.getItem(LANG_KEY)
  } catch {
    return 'en' //storage can be blocked (private mode), english is the default anyway
  }
  if (LANGS.includes(saved)) return saved
  return 'en'
}

export default function App() {
  const [lang, setLang] = useState(loadLang)
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(() => getToken() !== null) //only wait for /api/me if there is a saved token
  const [links, setLinks] = useState([])
  const [selected, setSelected] = useState(null)
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [error, setError] = useState('')

  const t = STRINGS[lang]

  //saved token from last time: ask the api who it belongs to
  useEffect(() => {
    if (!getToken()) return
    me()
      .then(setUser)
      .catch(clearToken) //token is no longer valid, back to the login screen
      .finally(() => setBooting(false))
  }, [])

  //load the links every time someone logs in (also after the boot above)
  useEffect(() => {
    if (!user) return
    listLinks()
      .then((list) => {
        setLinks(list)
        setError('')
      })
      .catch((err) => setError(err.message))
  }, [user])

  function switchLang(next) {
    setLang(next)
    document.documentElement.lang = next
    try {
      localStorage.setItem(LANG_KEY, next)
    } catch {
      //can't save it, the switch still works until a refresh
    }
  }

  async function handleLogout() {
    try {
      await logout()
    } catch {
      //doesn't matter, the token is cleared either way
    }
    clearToken()
    setUser(null)
    setLinks([])
    setSelected(null)
    setStats(null)
  }

  async function selectLink(slug) {
    setSelected(slug)
    setStats(null)
    setStatsLoading(true)
    try {
      setStats(await linkStats(slug))
    } catch {
      setStats(null)
    }
    setStatsLoading(false)
  }

  async function handleCreate(url, slug) {
    const created = await createLink(url, slug)
    setLinks([created, ...links]) //newest first, same order the api uses
    selectLink(created.slug)
  }

  async function handleDelete(slug) {
    await deleteLink(slug)
    setLinks(links.filter((link) => link.slug !== slug))
    if (selected === slug) {
      setSelected(null)
      setStats(null)
    }
  }

  const langButtons = []
  for (const code of LANGS) {
    let className = 'langToggle__btn'
    if (code === lang) className += ' langToggle__btn--on'
    langButtons.push(
      <button key={code} type="button" className={className} onClick={() => switchLang(code)}>
        {code.toUpperCase()}
      </button>,
    )
  }
  const langToggle = (
    <div className="langToggle" role="group" aria-label="Language">
      {langButtons}
    </div>
  )

  if (booting) return <div className="boot">{t.booting}</div>

  if (!user) {
    return (
      <div className="app app--auth">
        <div className="mastheadTop mastheadTop--auth">{langToggle}</div>
        <Auth onLogin={setUser} t={t} />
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

      {error && (
        <div className="banner banner--error">
          {t.apiError} ({error})
        </div>
      )}

      <div className="layout">
        <section className="list">
          <div className="list__head">{t.yourLinks}</div>
          {links.length === 0 && !error && <div className="list__empty">{t.noLinks}</div>}
          {links.map((link) => (
            <LinkRow
              key={link.slug}
              link={link}
              active={selected === link.slug}
              onSelect={selectLink}
              onDelete={handleDelete}
              t={t}
            />
          ))}
        </section>

        <section className="panel">
          {selected && <Stats data={stats} loading={statsLoading} t={t} />}
          {!selected && <div className="panel__empty">{t.pickLink}</div>}
        </section>
      </div>

      <footer className="footer">
        <span>{t.footer}</span>
        <span className="footer__rights">
          © 2026 David Jelen |{' '}
          <a href="https://github.com/jelenProgramming" target="_blank" rel="noopener noreferrer">
            jelenProgramming
          </a>
        </span>
      </footer>
    </div>
  )
}
