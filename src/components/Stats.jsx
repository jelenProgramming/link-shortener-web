import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { BarChart3, Globe, Clock3, MousePointerClick } from 'lucide-react'

//the api only sends days that had clicks, I fill the other days with 0 so the chart has no gaps
function fillLast30Days(byDay) {
  const counts = {}
  const days = []
  for (const row of byDay) counts[row.day] = row.count
  for (let i = 29; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const day = date.toISOString().slice(0, 10) //yyyy-mm-dd in UTC, same as the api
    days.push({ label: day.slice(5), clicks: counts[day] || 0 }) //label is just mm-dd
  }
  return days
}

function ClicksChart({ byDay, t }) {
  if (byDay.length === 0) return <p className="stats__empty">{t.noClicks30}</p>
  const days = fillLast30Days(byDay)
  return (
    <div className="chartwrap">
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={days} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#26304a" strokeDasharray="3 3" vertical={false} />
          {/* interval 6 = a label every 7th day, 30 labels don't fit */}
          <XAxis
            dataKey="label"
            interval={6}
            stroke="#6b7896"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#6b7896"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            width={34}
          />
          <Tooltip
            cursor={{ stroke: '#3b4666' }}
            contentStyle={{
              background: '#131c2e',
              border: '1px solid #26304a',
              borderRadius: 0,
              color: '#e8edf7',
              fontSize: 12,
            }}
            labelStyle={{ color: '#9aa6c0' }}
          />
          <Area
            type="linear"
            dataKey="clicks"
            name={t.clicks}
            stroke="#34d399"
            strokeWidth={2}
            fill="#34d399"
            fillOpacity={0.12}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function Stats({ data, loading, t }) {
  if (loading) return <div className="stats stats--loading">{t.loadingStats}</div>
  if (!data) return null

  const stats = data.stats
  const shortUrl = data.link.short_url.replace(/^https?:\/\//, '') //no need to show https:// in the title

  return (
    <div className="stats">
      <div className="stats__head">
        <h3 className="stats__title">{shortUrl}</h3>
        <div className="stats__total">
          <MousePointerClick className="sec-ico" aria-hidden="true" />
          <span className="stats__totalnum">{stats.total}</span> {t.totalClicks}
        </div>
      </div>

      <div className="stats__section">
        <div className="stats__label">
          <BarChart3 className="sec-ico" aria-hidden="true" /> {t.last30}
        </div>
        <ClicksChart byDay={stats.by_day} t={t} />
      </div>

      <div className="stats__cols">
        <div className="stats__section">
          <div className="stats__label">
            <Globe className="sec-ico" aria-hidden="true" /> {t.topReferrers}
          </div>
          {stats.top_referers.length === 0 && <p className="stats__empty">{t.nothingYet}</p>}
          {stats.top_referers.length > 0 && (
            <ul className="reflist">
              {stats.top_referers.map((row, i) => (
                <li key={i}>
                  <span className="reflist__name">{row.referer}</span>
                  <span className="reflist__count">{row.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="stats__section">
          <div className="stats__label">
            <Clock3 className="sec-ico" aria-hidden="true" /> {t.recentClicks}
          </div>
          {stats.recent.length === 0 && <p className="stats__empty">{t.nothingYet}</p>}
          {stats.recent.length > 0 && (
            <ul className="reflist">
              {stats.recent.map((click, i) => (
                <li key={i}>
                  <span className="reflist__name">{click.referer}</span>
                  <span className="reflist__count">{new Date(click.at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
