import { useEffect, useState } from 'react'
import { go, goSection } from '../lib/router'
import { LogoMark } from './ui'

export const REPO_URL = 'https://github.com/SannyDermawan/Thinkprint'
/** Set once the demo video is uploaded (the owner records it). */
export const DEMO_URL = ''

export function Navbar({ dark }: { dark: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${dark ? 'dark' : 'light'}${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap nav-inner">
        <button className="logo" onClick={() => go('/')} aria-label="Thinkprint home">
          <LogoMark /> Thinkprint
        </button>
        <nav className="nav-links" aria-label="Main">
          <button onClick={() => goSection('how')}>How it works</button>
          <button onClick={() => goSection('try')}>Try it</button>
          <button onClick={() => goSection('method')}>Method</button>
          <button onClick={() => go('/teacher')}>For teachers</button>
        </nav>
        <button className={`btn btn-sm ${dark ? 'btn-white' : 'btn-primary'}`} onClick={() => go('/check')}>
          Start the check
        </button>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ color: '#fff' }}>
              <LogoMark /> Thinkprint
            </div>
            <p style={{ marginTop: 12, maxWidth: 320 }}>Diagnose misconceptions, not just mistakes.</p>
            <p className="tiny" style={{ marginTop: 12, color: '#8ea3cc' }}>
              Educational prototype. Not a graded assessment.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><button className="link" onClick={() => go('/check')}>Check</button></li>
              <li><button className="link" onClick={() => go('/explore')}>Explore</button></li>
              <li><button className="link" onClick={() => go('/teacher')}>For teachers</button></li>
            </ul>
          </div>
          <div>
            <h4>Project</h4>
            <ul>
              <li><a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a></li>
              {DEMO_URL && (
                <li><a href={DEMO_URL} target="_blank" rel="noreferrer">Demo video</a></li>
              )}
              <li><button className="link" onClick={() => goSection('method')}>Method</button></li>
            </ul>
          </div>
          <div>
            <h4>Hackathon</h4>
            <ul>
              <li><a href="https://constructed-2026.devpost.com/" target="_blank" rel="noreferrer">Built for ConstructEd 2026</a></li>
              <li><button className="link" onClick={() => goSection('sources')}>Research sources</button></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Thinkprint · MIT License</span>
          <span>Fonts: Plus Jakarta Sans & JetBrains Mono (SIL Open Font License 1.1)</span>
          <span>Questions are original; research is cited in Method.</span>
        </div>
      </div>
    </footer>
  )
}
