//own file (not in LinkRow.jsx) so node --test can import it without jsx
export function timeAgo(iso, t, lang) {
  const seconds = (Date.now() - new Date(iso)) / 1000
  let amount
  if (seconds < 60) return t.justNow
  if (seconds < 3600) amount = Math.floor(seconds / 60) + t.minAgo
  else if (seconds < 86400) amount = Math.floor(seconds / 3600) + t.hourAgo
  else amount = Math.floor(seconds / 86400) + t.dayAgo
  if (lang === 'en') return amount //english strings already end in "ago": "5m ago"
  return t.ago + amount //de/sl put it in front: "vor 5 min", "pred 5 min"
}
