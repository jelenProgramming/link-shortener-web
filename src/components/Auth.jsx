import { useState } from 'react'
import { login, register, token } from '../api'

export default function Auth({ onAuthed, t }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const fn = mode === 'login' ? login : register
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form
      const res = await fn(payload)
      token.set(res.token)
      onAuthed(res.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__brand">Shortify</div>
        <p className="auth__tag">{t.authTag}</p>
        <div className="auth__switch">
          <button
            type="button"
            className={mode === 'login' ? 'auth__switchBtn auth__switchBtn--on' : 'auth__switchBtn'}
            onClick={() => setMode('login')}
          >
            {t.logIn}
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'auth__switchBtn auth__switchBtn--on' : 'auth__switchBtn'}
            onClick={() => setMode('register')}
          >
            {t.signUp}
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <input className="auth__field" placeholder={t.namePlaceholder} value={form.name} onChange={set('name')} />
          )}
          <input
            className="auth__field"
            type="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            value={form.email}
            onChange={set('email')}
          />
          <div className="auth__pw">
            <input
              className="auth__field"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={t.passwordPlaceholder}
              value={form.password}
              onChange={set('password')}
            />
            <button
              type="button"
              className="auth__pwToggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t.hidePassword : t.showPassword}
            >
              {showPassword ? t.hidePassword : t.showPassword}
            </button>
          </div>
          {error && <div className="auth__error">{error}</div>}
          <button className="auth__btn" type="submit" disabled={busy}>
            {busy ? t.pleaseWait : mode === 'login' ? t.logIn : t.createAccount}
          </button>
        </form>
      </div>
    </div>
  )
}
