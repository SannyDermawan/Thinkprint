import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import bank from '../src/content/items.json'
import { API_BANK } from '../api/_lib/bank'
import { buildApiBank } from '../api/_lib/buildBank'
import { handleExplain, handleTutor } from '../api/_lib/handlers'
import { rateLimited, resetRateLimits } from '../api/_lib/rateLimit'
import { evidenceInText, validateExplain } from '../api/_lib/validate'

const ALLOWED = ['gamblers', 'representativeness', 'equiprobability', 'small_numbers', 'base_rate', 'conjunction', 'correct', 'other']

const post = (path: string, body: unknown, ip = '1.2.3.4') =>
  new Request(`https://example.test${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })

const groqReply = (content: string, status = 200) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status })

describe('server bank copy', () => {
  it('api/_lib/bank.ts matches src/content/items.json (run scripts/sync-api-bank.ts if this fails)', () => {
    expect(API_BANK).toEqual(buildApiBank(bank as never))
  })
})

describe('validateExplain (PRD 6.5A server-side checks)', () => {
  const text = 'i think tails is due because it has been heads so many times'
  it('accepts an allowed label with a real quote', () => {
    const r = validateExplain({ label: 'gamblers', evidence: 'tails is due', confidence: 0.9, feedback: 'Many people think so.' }, text, ALLOWED)
    expect(r.label).toBe('gamblers')
    expect(r.evidence).toBe('tails is due')
  })
  it('ignores case and spacing differences in the quote', () => {
    expect(evidenceInText('Tails  is DUE', text)).toBe(true)
  })
  it('turns an invented quote into "other"', () => {
    const r = validateExplain({ label: 'gamblers', evidence: 'the coin remembers', confidence: 0.9, feedback: 'x' }, text, ALLOWED)
    expect(r.label).toBe('other')
    expect(r.evidence).toBe('')
  })
  it('turns an unknown label into "other"', () => {
    const r = validateExplain({ label: 'hot_hand', evidence: 'tails is due', confidence: 0.9, feedback: 'x' }, text, ALLOWED)
    expect(r.label).toBe('other')
  })
  it('clamps confidence and never says "wrong"', () => {
    const r = validateExplain({ label: 'correct', evidence: 'heads so many times', confidence: 7, feedback: 'That is wrong.' }, text, ALLOWED)
    expect(r.confidence).toBe(1)
    expect(r.feedback).not.toMatch(/\bwrong\b/i)
  })
  it('handles garbage', () => {
    expect(validateExplain(null, text, ALLOWED).label).toBe('other')
    expect(validateExplain('hello', text, ALLOWED).label).toBe('other')
  })
})

describe('rate limit', () => {
  it('allows 20 requests per 10 minutes per key, then blocks', () => {
    resetRateLimits()
    const now = 1_000_000
    for (let i = 0; i < 20; i++) expect(rateLimited('k', now + i)).toBe(false)
    expect(rateLimited('k', now + 21)).toBe(true)
    expect(rateLimited('k', now + 10 * 60 * 1000 + 30)).toBe(false)
  })
})

describe('/api/explain and /api/tutor fall back instead of failing', () => {
  const OLD = process.env.GROQ_API_KEY
  beforeEach(() => resetRateLimits())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
    if (OLD === undefined) delete process.env.GROQ_API_KEY
    else process.env.GROQ_API_KEY = OLD
  })

  it('no key → 200 { ok:false, reason:"resting" } (key switched off)', async () => {
    delete process.env.GROQ_API_KEY
    const res = await handleExplain(post('/api/explain', { itemId: 'gf1', text: 'tails is due' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: false, reason: 'resting' })
    const t = await handleTutor(post('/api/tutor', { family: 'gamblers', messages: [{ role: 'user', content: 'why?' }] }))
    expect(await t.json()).toEqual({ ok: false, reason: 'resting' })
  })

  it('rejects bad input and over-long text', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    expect((await handleExplain(post('/api/explain', { itemId: 'nope', text: 'x' }))).status).toBe(400)
    expect((await handleExplain(post('/api/explain', { itemId: 'gf1', text: 'x'.repeat(301) }))).status).toBe(400)
    const seven = Array.from({ length: 7 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'hi' }))
    expect((await handleTutor(post('/api/tutor', { family: 'gamblers', messages: seven }))).status).toBe(400)
    expect((await handleTutor(post('/api/tutor', { family: 'cooking', messages: [{ role: 'user', content: 'hi' }] }))).status).toBe(400)
  })

  it('first model rate-limited → second model answers', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    const calls: string[] = []
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const model = JSON.parse(String(init.body)).model as string
      calls.push(model)
      if (model === 'openai/gpt-oss-20b') return new Response('{}', { status: 429 })
      return groqReply(JSON.stringify({ label: 'gamblers', evidence: 'tails is due', confidence: 0.8, feedback: 'Lots of people think that. Let\'s test it.' }))
    })
    const res = await handleExplain(post('/api/explain', { itemId: 'gf1', text: 'tails is due now' }))
    const body = await res.json()
    expect(calls).toEqual(['openai/gpt-oss-20b', 'openai/gpt-oss-120b'])
    expect(body.ok).toBe(true)
    expect(body.result.label).toBe('gamblers')
  })

  it('sends the question\'s target family and the tie-break rules to the model', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    let sent: { messages: { role: string; content: string }[] } | null = null
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body))
      return groqReply(JSON.stringify({ label: 'conjunction', evidence: 'the detail fits him', confidence: 0.8, feedback: 'Many people think this way. Let\'s test it.' }))
    })
    await handleExplain(post('/api/explain', { itemId: 'cj1', text: 'the detail fits him so its more likely' }))
    const system = sent!.messages[0].content
    const user = JSON.parse(sent!.messages[1].content)
    expect(user.target_family).toBe('conjunction')
    expect(system).toContain('is conjunction, not representativeness')
    expect(system).toContain('is small_numbers, not equiprobability')
  })

  it('both models fail → resting, never an error status', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    vi.stubGlobal('fetch', async () => new Response('boom', { status: 500 }))
    const res = await handleExplain(post('/api/explain', { itemId: 'gf1', text: 'each flip is independent' }))
    expect(res.status).toBe(200)
    expect((await res.json()).reason).toBe('resting')
  })

  it('Groq slower than 8 s → resting', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    vi.stubGlobal('fetch', (_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
      }),
    )
    const started = Date.now()
    const res = await handleTutor(post('/api/tutor', { family: 'gamblers', messages: [{ role: 'user', content: 'why?' }] }))
    expect((await res.json()).reason).toBe('resting')
    expect(Date.now() - started).toBeLessThan(9000)
  }, 12000)

  it('model returns invalid JSON → resting', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    vi.stubGlobal('fetch', async () => groqReply('not json'))
    const res = await handleExplain(post('/api/explain', { itemId: 'gf1', text: 'something new here' }))
    expect((await res.json()).reason).toBe('resting')
  })

  it('21st request from one IP within 10 minutes → 429', async () => {
    process.env.GROQ_API_KEY = 'test-key'
    vi.stubGlobal('fetch', async () => groqReply('A short tutor answer.'))
    for (let i = 0; i < 20; i++) {
      const r = await handleTutor(post('/api/tutor', { family: 'gamblers', messages: [{ role: 'user', content: `q${i}` }] }, '9.9.9.9'))
      expect(r.status).toBe(200)
    }
    const blocked = await handleTutor(post('/api/tutor', { family: 'gamblers', messages: [{ role: 'user', content: 'again' }] }, '9.9.9.9'))
    expect(blocked.status).toBe(429)
  })

  it('never echoes the API key', async () => {
    process.env.GROQ_API_KEY = 'super-secret-test-key'
    vi.stubGlobal('fetch', async () => groqReply('Coins have no memory.'))
    const res = await handleTutor(post('/api/tutor', { family: 'gamblers', messages: [{ role: 'user', content: 'why?' }] }))
    expect(await res.text()).not.toContain('super-secret-test-key')
  })
})
