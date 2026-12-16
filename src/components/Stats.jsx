import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { fill_missing_days } from '../chartDays'
import { timeAgo } from '../timeAgo'

function ClicksChart({ data, t }) {
  if (!data.length) return <p className="stats__empty">{t.noClicks30}</p>
  const rows = fill_missing_days(data)
  return (
    <div className="chartwrap">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={rows} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
          {/* currentColor, so the chart takes the panel's text colour and needs no hex of its own */}
          <XAxis dataKey="label" stroke="currentColor" tick={{ fill: 'currentColor' }} tickLine={false} interval={6} />
          <YAxis stroke="currentColor" tick={{ fill: 'currentColor' }} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
          <Tooltip cursor={false} contentStyle={{ background: 'var(--paper)', border: '1px solid rgba(20, 28, 36, 0.16)', borderRadius: 6, color: 'var(--ink)' }} />
          <Bar dataKey="count" name={t.clicks} fill="currentColor" isAnimationActive={false} />
        </BarChart>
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

function DeleteLink({ slug, onDelete, t }) { //lives here, not on every row, so it can't be hit while scrolling the list
  const [confirming, setConfirming] = useState(false)
  return (
    <button type="button" className={`stats__del ${confirming ? 'stats__del--confirm' : ''}`} onClick={() => confirming ? onDelete(slug) : setConfirming(true)} onBlur={() => setConfirming(false)}>
      {confirming ? t.deleteConfirm : t.deleteTitle}
    </button>
  )
}

export default function Stats({ data, loading, onRetarget, onDelete, t, lang }) {
  if (loading) return <div className="stats stats--loading">{t.loadingStats}</div>
  if (!data) return null

  const { stats } = data
  return (
    <div className="stats">
      <div className="stats__head">
        <h3 className="stats__title">{data.link.short_url.replace(/^https?:\/\//, '')}</h3>
        <div className="stats__total">
          {stats.total} {t.totalClicks}
        </div>
      </div>

      <Target key={data.link.slug} link={data.link} onRetarget={onRetarget} t={t} />

      <div className="stats__section">
        <h4 className="stats__label">{t.last30}</h4>
        <ClicksChart data={stats.by_day} t={t} />
      </div>

      <div className="stats__cols">
        <div className="stats__section">
          <h4 className="stats__label">{t.topReferrers}</h4>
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
          <h4 className="stats__label">{t.recentClicks}</h4>
          {stats.recent.length ? (
            <ul className="reflist">
              {stats.recent.map((r, i) => (
                <li key={i}>
                  <span className="reflist__name">{r.referer}</span>
                  <span className="reflist__count">{timeAgo(r.at, t, lang)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="stats__empty">{t.nothingYet}</p>
          )}
        </div>
      </div>
      <DeleteLink key={data.link.slug} slug={data.link.slug} onDelete={onDelete} t={t} />
    </div>
  )
}
