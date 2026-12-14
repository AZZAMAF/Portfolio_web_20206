import { useEffect, useState } from 'react'
import { api, setCsrfToken } from './api.js'
import { RESOURCES } from './resources.js'
import ResourcePage from './ResourcePage.jsx'
import { DashboardPage, MediaPage, SectionsPage, SettingsPage } from './pages.jsx'
import { Btn, Field, Notice, inputClass, useList } from './ui.jsx'

const NAV = [
  { key: 'dashboard', title: 'Dashboard' },
  { key: 'settings', title: 'Site settings' },
  { key: 'sections', title: 'Teks section' },
  ...RESOURCES.map((r) => ({ key: r.key, title: r.title })),
  { key: 'media', title: 'Media' },
]

const currentPage = () => window.location.hash.replace(/^#\/?/, '') || 'dashboard'

export default function AdminApp() {
  const [me, setMe] = useState(undefined) // undefined = checking, null = logged out

  useEffect(() => {
    api('GET', '/api/auth/me')
      .then((user) => {
        setCsrfToken(user.csrfToken)
        setMe(user)
      })
      .catch(() => setMe(null))
  }, [])

  if (me === undefined) return <p className="p-8 font-body text-muted">Memuat…</p>
  if (!me) return <Login onLogin={setMe} />
  return <Shell me={me} onLogout={() => setMe(null)} />
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await api('POST', '/api/auth/login', { email, password })
      setCsrfToken(user.csrfToken)
      onLogin(user)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-4 font-body">
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-7 shadow-lg">
        <h1 className="text-[24px] font-bold text-primary">Admin login</h1>
        <Notice error={error} />
        <Field label="Email">
          <input className={inputClass} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password">
          <input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <Btn type="submit" disabled={busy}>
          {busy ? 'Masuk…' : 'Masuk'}
        </Btn>
        <p className="text-[12px] text-muted">Lupa password? Jalankan npm run admin:reset-password di server.</p>
      </form>
    </main>
  )
}

function Shell({ me, onLogout }) {
  const [page, setPage] = useState(currentPage)
  const [media, reloadMedia] = useList('/api/admin/media')

  useEffect(() => {
    const onHash = () => setPage(currentPage())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const logout = async () => {
    await api('POST', '/api/auth/logout').catch(() => {})
    onLogout()
  }

  const resource = RESOURCES.find((r) => r.key === page)
  const mediaList = media || []

  return (
    <div className="flex min-h-screen bg-[#f7f5f2] font-body text-text max-md:flex-col">
      <aside className="flex w-60 shrink-0 flex-col gap-1 bg-primary p-4 text-white max-md:w-full">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[18px] font-bold">Portfolio CMS</span>
          <a href="/" target="_blank" rel="noreferrer" className="text-[12px] underline opacity-80">
            Lihat situs
          </a>
        </div>
        <nav className="flex flex-col gap-0.5 max-md:flex-row max-md:flex-wrap">
          {NAV.map((item) => (
            <a
              key={item.key}
              href={`#/${item.key}`}
              aria-current={page === item.key ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-[14px] font-medium ${page === item.key ? 'bg-white text-primary' : 'hover:bg-white/10'}`}
            >
              {item.title}
            </a>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 pt-6 text-[12px] opacity-90">
          <span className="truncate">{me.email}</span>
          <button type="button" onClick={logout} className="self-start underline">
            Logout
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8 max-md:p-4">
        {page === 'settings' ? (
          <SettingsPage media={mediaList} reloadMedia={reloadMedia} />
        ) : page === 'sections' ? (
          <SectionsPage />
        ) : page === 'media' ? (
          <MediaPage media={mediaList} reloadMedia={reloadMedia} />
        ) : resource ? (
          <ResourcePage key={resource.key} resource={resource} media={mediaList} reloadMedia={reloadMedia} />
        ) : (
          <DashboardPage />
        )}
      </main>
    </div>
  )
}
