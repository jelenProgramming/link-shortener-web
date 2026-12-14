import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { BarChart3, Globe, Clock3, MousePointerClick } from 'lucide-react'
import { fill_missing_days } from '../chartDays'

function ClicksChart({ data, t }) {
  if (!data.length) return <p className="stats__empty">{t.noClicks30}</p>
  const rows = fill_missing_days(data)
  return (
    <div className="chartwrap">
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={rows} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#26304a" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" stroke="#6b7896" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#6b7896" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} width={34} />
          <Tooltip
            cursor={{ stroke: '#3b4666' }}
            contentStyle={{ background: '#131c2e', border: '1px solid #26304a', borderRadius: 0, color: '#e8edf7', fontSize: 12 }}
            labelStyle={{ color: '#9aa6c0' }}
          />
          <Area type="linear" dataKey="count" stroke="#34d399" strokeWidth={2} fill="#34d399" fillOpacity={0.12} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function Target({ link, onRetarget, t }) { //the slug stays, so links already shared start pointing somewhere new
  const [url, setUrl] = useState(link.original_url)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onRetarget(link.slug, url)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <form className="stats__section" onSubmit={submit}>
      <label className="stats__label" htmlFor="target">{t.pointsTo}</label>
      <div className="create__row">
        <input id="target" className="create__url" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="create__btn" type="submit" disabled={busy || url === link.original_url}>{t.save}</button>
      </div>
      {error && <div className="create__error">{error}</div>}
    </form>
  )
}

export default function Stats({ data, loading, onRetarget, t, lang }) {
  if (loading) return <div className="stats stats--loading">{t.loadingStats}</div>
  if (!data) return null

  const { stats } = data
  return (
    <div className="stats">
      <div className="stats__head">
        <h3 className="stats__title">{data.link.short_url.replace(/^https?:\/\//, '')}</h3>
        <div className="stats__total">
          <MousePointerClick className="sec-ico" aria-hidden="true" />
          <span className="stats__totalnum">{stats.total}</span> {t.totalClicks}
        </div>
      </div>

      <Target key={data.link.slug} link={data.link} onRetarget={onRetarget} t={t} />

      <div className="stats__section">
        <div className="stats__label"><BarChart3 className="sec-ico" aria-hidden="true" /> {t.last30}</div>
        <ClicksChart data={stats.by_day} t={t} />
      </div>

      <div className="stats__cols">
        <div className="stats__section">
          <div className="stats__label"><Globe className="sec-ico" aria-hidden="true" /> {t.topReferrers}</div>
          {stats.top_referers.length ? (
            <ul className="reflist">
              {stats.top_referers.map((r, i) => (
                <li key={i}>
                  <span className="reflist__name">{r.referer}</span>
                  <span className="reflist__count">{r.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="stats__empty">{t.nothingYet}</p>
          )}
        </div>

        <div className="stats__section">
          <div className="stats__label"><Clock3 className="sec-ico" aria-hidden="true" /> {t.recentClicks}</div>
          {stats.recent.length ? (
            <ul className="reflist">
              {stats.recent.map((r, i) => (
                <li key={i}>
                  <span className="reflist__name">{r.referer}</span>
                  <span className="reflist__count">{new Date(r.at).toLocaleString(lang)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="stats__empty">{t.nothingYet}</p>
          )}
        </div>
      </div>
    </div>
  )
}
