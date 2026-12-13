const DAY_MS = 24 * 60 * 60 * 1000

//the api only sends days that had clicks, so the missing days get 0 or the chart skips them
//(now is a parameter only so the test can pick the date)
export function fill_missing_days(byDay, now = Date.now()) {
  const counts = {}
  const rows = []
  for (const row of byDay) counts[row.day] = row.count
  for (let i = 30; i >= 0; i--) {
    //31 days: the api counts from exactly 30 days ago, so that date can show up too
    const day = new Date(now - i * DAY_MS).toISOString().slice(0, 10) //yyyy-mm-dd in UTC, same as the api
    rows.push({ label: day.slice(5), count: counts[day] || 0 }) //label is just mm-dd
  }
  return rows
}
