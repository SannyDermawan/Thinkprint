import type { ReactNode } from 'react'
import { CHECK_ITEMS, FAMILIES } from '../lib/bank'
import { go } from '../lib/router'
import { useStore } from '../lib/store'
import { LogoMark } from './ui'

type NavId = 'result' | 'check' | 'explore' | 'teacher'

const NAV: { id: NavId; label: string; path: string; icon: ReactNode }[] = [
  { id: 'check', label: 'Check', path: '/check', icon: <Icon d="M4 12l5 5L20 6" /> },
  { id: 'result', label: 'My Thinkprint', path: '/result', icon: <Icon d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { id: 'explore', label: 'Explore', path: '/explore', icon: <Icon d="M12 2a10 10 0 100 20 10 10 0 000-20zm4 6l-2.5 5.5L8 16l2.5-5.5z" /> },
  { id: 'teacher', label: 'Class view', path: '/teacher', icon: <Icon d="M3 7l9-4 9 4-9 4-9-4zm3 2.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3V9.5" /> },
]

export function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

export function AppShell({ active, title, crumb, actions, children }: { active: NavId; title: string; crumb?: string; actions?: ReactNode; children: ReactNode }) {
  const s = useStore()
  const answered = CHECK_ITEMS.filter((i) => s.responses[i.id]).length
  const rechecks = Object.keys(s.rechecks).length
  return (
    <div className="shell">
      <aside className="side" aria-label="App navigation">
        <button className="logo side-logo" onClick={() => go('/')} aria-label="Thinkprint home">
          <LogoMark /> Thinkprint
        </button>
        <nav className="side-nav">
          {NAV.map((n) => (
            <button key={n.id} className={`side-link${active === n.id ? ' on' : ''}`} onClick={() => go(n.path)} aria-current={active === n.id ? 'page' : undefined}>
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="side-progress">
          <div className="sp-row"><span>Check</span><b>{answered}/{CHECK_ITEMS.length}</b></div>
          <div className="progress"><div style={{ width: `${(answered / CHECK_ITEMS.length) * 100}%` }} /></div>
          <div className="sp-row" style={{ marginTop: 12 }}><span>Re-checks</span><b>{rechecks}/{FAMILIES.length}</b></div>
          <div className="progress"><div style={{ width: `${(rechecks / FAMILIES.length) * 100}%` }} /></div>
        </div>
        <button className="side-back" onClick={() => go('/')}>← Back to site</button>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="logo mobile-only" onClick={() => go('/')} aria-label="Thinkprint home"><LogoMark /></button>
            <div>
              {crumb && <div className="crumb">{crumb}</div>}
              <h1 className="topbar-title">{title}</h1>
            </div>
          </div>
          <div className="topbar-actions">{actions}</div>
        </header>
        <div className="shell-content">{children}</div>
      </div>
      <nav className="tabbar" aria-label="App navigation">
        {NAV.map((n) => (
          <button key={n.id} className={active === n.id ? 'on' : ''} onClick={() => go(n.path)}>
            {n.icon}
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
