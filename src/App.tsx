import { MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import { Footer, Navbar } from './components/Chrome'
import { FAMILIES } from './lib/bank'
import { useRoute } from './lib/router'
import type { FamilyId } from './lib/types'
import Check from './pages/Check'
import Explore, { ExploreIndex } from './pages/Explore/Explore'
import Landing from './pages/Landing'
import Result from './pages/Result'
import Teacher from './pages/Teacher'
import EvalRunner from './pages/EvalRunner'

const TITLES: Record<string, string> = {
  '/check': 'Check',
  '/result': 'Your Thinkprint',
  '/explore': 'Explore',
  '/teacher': 'For teachers',
}

export default function App() {
  const { path, anchor } = useRoute()

  useEffect(() => {
    if (anchor) {
      const t = setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }), 60)
      return () => clearTimeout(t)
    }
  }, [anchor, path])

  useEffect(() => {
    if (!anchor) window.scrollTo({ top: 0 })
  }, [path, anchor])

  useEffect(() => {
    const base = path.startsWith('/explore/') ? 'Explore' : TITLES[path]
    document.title = base ? `${base} · Thinkprint` : 'Thinkprint · Diagnose misconceptions, not just mistakes'
  }, [path])

  let page = <Landing />
  if (path === '/check') page = <Check />
  else if (path === '/result') page = <Result />
  else if (path === '/teacher') page = <Teacher />
  else if (path === '/eval') page = <EvalRunner />
  else if (path === '/explore') page = <ExploreIndex />
  else if (path.startsWith('/explore/')) {
    const id = path.split('/')[2] as FamilyId
    page = FAMILIES.some((f) => f.id === id) ? <Explore key={id} family={id} /> : <ExploreIndex />
  }

  const inApp = path !== '/' && path !== '' && path !== '/eval'
  return (
    <MotionConfig reducedMotion="user">
      {!inApp && <Navbar dark={path === '/' || path === ''} />}
      {page}
      {!inApp && <Footer />}
    </MotionConfig>
  )
}
