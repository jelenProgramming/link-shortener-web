# Shortify (web)

React frontend for a URL shortener with click analytics. Log in, shorten a URL (optionally with your
own slug), copy the short link, and see how many clicks it got: clicks per day for the last 30 days,
top referrers and the most recent visits. The UI is in English, German and Slovenian.

- Live: https://linkshort-web-six.vercel.app
- API (Laravel + Sanctum): [link-shortener](https://github.com/jelenProgramming/link-shortener)
- Stack: React 18, Vite, Recharts for the chart, lucide-react icons, deployed on Vercel

The short links themselves (`https://<api host>/<slug>`) are served by the API, this app only talks
to its JSON endpoints.

## Running it locally

Start the API first (see its README), it runs on http://127.0.0.1:8000. Then:

```bash
npm ci
cp .env.example .env    # VITE_API_URL=http://127.0.0.1:8000
npm run dev             # http://localhost:5173
```

The API only allows `http://localhost:5173` and the Vercel domain in its CORS config, so keep the
default port.

```bash
npm run lint
npm run build           # output in dist/
```

## Where things are

```
src/api.js              every API call + the token in localStorage
src/strings.js          all texts in en / de / sl
src/App.jsx             login state, the link list and the selected link
src/components/
  Auth.jsx              login / sign up form
  CreateForm.jsx        the "shorten" form
  LinkRow.jsx           one link in the list (copy, delete, time ago)
  Stats.jsx             total, clicks per day chart, referrers, recent clicks
vercel.json             security headers (CSP only allows the API host)
```
