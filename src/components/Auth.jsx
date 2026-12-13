import { useState } from 'react'
import { login, register, saveToken } from '../api'

export default function Auth({ onLogin, t }) {
  const [mode, setMode] = useState('login') //'login' or 'register', same form for both
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let res
      if (mode === 'login') res = await login(email, password)
      else res = await register(name, email, password)
      saveToken(res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  let buttonText = t.logIn
  if (mode === 'register') buttonText = t.createAccount
  if (busy) buttonText = t.pleaseWait

  let loginTab = 'auth__switchBtn'
  let registerTab = 'auth__switchBtn'
  if (mode === 'login') loginTab += ' auth__switchBtn--on'
  else registerTab += ' auth__switchBtn--on'

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__brand">Shortify</div>
        <p className="auth__tag">{t.authTag}</p>
        <div className="auth__switch">
          <button type="button" className={loginTab} onClick={() => setMode('login')}>
            {t.logIn}
          </button>
          <button type="button" className={registerTab} onClick={() => setMode('register')}>
            {t.signUp}
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <input
              className="auth__field"
              placeholder={t.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className="auth__field"
            type="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="auth__field"
            type="password"
            placeholder={t.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <div className="auth__error">{error}</div>}
          <button className="auth__btn" type="submit" disabled={busy}>
            {buttonText}
          </button>
        </form>
      </div>
    </div>
  )
}
