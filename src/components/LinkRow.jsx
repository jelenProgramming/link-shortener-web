import { useState } from 'react'
import { Copy, Check, Trash2 } from 'lucide-react'
import { timeAgo } from '../timeAgo'

export default function LinkRow({ link, active, onSelect, onDelete, t, lang }) {
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState(false) //deleting also drops every click, so it takes two clicks

  function copy(e) {
    e.stopPropagation()
    navigator.clipboard?.writeText(link.short_url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  }

  function remove(e) {
    e.stopPropagation()
    if (!confirming) return setConfirming(true)
    onDelete(link.slug)
  }

  return (
    <div className={`row ${active ? 'row--active' : ''}`} onClick={() => onSelect(link.slug)}>
      <div className="row__main">
        <div className="row__short">
          <span className="row__slug">/{link.slug}</span>
          <button className={`row__copy ${copied ? 'row__copy--done' : ''}`} onClick={copy}>
            {copied ? <Check className="row-ico" aria-hidden="true" /> : <Copy className="row-ico" aria-hidden="true" />}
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
        <div className="row__time">{timeAgo(link.created_at, t, lang)}</div>
        <button
          className={`row__del ${confirming ? 'row__del--confirm' : ''}`}
          onClick={remove}
          onBlur={() => setConfirming(false)}
          title={t.deleteTitle}
        >
          {confirming ? t.deleteConfirm : <Trash2 className="row-ico" aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}
