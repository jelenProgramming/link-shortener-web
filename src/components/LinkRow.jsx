import { useState } from 'react'
import { Copy, Check, Trash2 } from 'lucide-react'

function timeAgo(iso, t) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  let amount
  let unit
  if (seconds < 60) return t.justNow
  if (seconds < 3600) {
    amount = Math.floor(seconds / 60)
    unit = t.minUnit
  } else if (seconds < 86400) {
    amount = Math.floor(seconds / 3600)
    unit = t.hourUnit
  } else {
    amount = Math.floor(seconds / 86400)
    unit = t.dayUnit
  }
  return t.agoBefore + amount + unit + t.agoAfter
}

export default function LinkRow({ link, active, onSelect, onDelete, t }) {
  const [copied, setCopied] = useState(false)

  function copy(e) {
    e.stopPropagation() //the whole row is clickable, a copy shouldn't also open the stats
    if (!navigator.clipboard) return //clipboard api only exists on https and localhost
    navigator.clipboard.writeText(link.short_url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  }

  function remove(e) {
    e.stopPropagation()
    onDelete(link.slug)
  }

  let rowClass = 'row'
  if (active) rowClass += ' row--active'
  let copyClass = 'row__copy'
  if (copied) copyClass += ' row__copy--done'

  return (
    <div className={rowClass} onClick={() => onSelect(link.slug)}>
      <div className="row__main">
        <div className="row__short">
          <span className="row__slug">/{link.slug}</span>
          <button className={copyClass} onClick={copy}>
            {copied && <Check className="row-ico" aria-hidden="true" />}
            {!copied && <Copy className="row-ico" aria-hidden="true" />}
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <div className="row__orig">{link.original_url}</div>
      </div>
      <div className="row__side">
        <div className="row__clicks">
          <span className="row__clicksnum">{link.clicks}</span>
          <span className="row__clickslbl">{t.clicks}</span>
        </div>
        <div className="row__time">{timeAgo(link.created_at, t)}</div>
        <button className="row__del" onClick={remove} title={t.deleteTitle}>
          <Trash2 className="row-ico" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
