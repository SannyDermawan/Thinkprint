/** Shared scoring for the AI accuracy evaluation (used by scripts/eval-ai.ts and the #/eval page). */
export const EVAL_LABELS = ['gamblers', 'representativeness', 'equiprobability', 'small_numbers', 'base_rate', 'conjunction', 'correct', 'other']

export interface EvalRow {
  id: string
  expected: string
  got: string
  evidence: string
  text: string
  set?: string
}

export interface EvalSummary {
  runAt: string
  total: number
  scored: number
  correct: number
  misconHit: number
  misconTotal: number
  matrix: Record<string, Record<string, number>>
  rows: EvalRow[]
}

export function summarizeEval(rows: EvalRow[], runAt = new Date().toISOString()): EvalSummary {
  const scored = rows.filter((r) => r.got !== 'RESTING')
  const misc = scored.filter((r) => !['correct', 'other'].includes(r.expected))
  const matrix: Record<string, Record<string, number>> = {}
  for (const e of EVAL_LABELS) matrix[e] = Object.fromEntries([...EVAL_LABELS, 'RESTING'].map((g) => [g, 0]))
  for (const r of rows) matrix[r.expected][r.got] = (matrix[r.expected][r.got] ?? 0) + 1
  return {
    runAt,
    total: rows.length,
    scored: scored.length,
    correct: scored.filter((r) => r.got === r.expected).length,
    misconHit: misc.filter((r) => r.got === r.expected).length,
    misconTotal: misc.length,
    matrix,
    rows,
  }
}

const SHORT: Record<string, string> = { gamblers: 'GF', representativeness: 'REP', equiprobability: 'EQ', small_numbers: 'SN', base_rate: 'BR', conjunction: 'CJ', correct: 'OK', other: 'OTH', RESTING: 'REST' }

function setLines(s: EvalSummary): string[] {
  const sets = [...new Set(s.rows.map((r) => r.set).filter(Boolean))] as string[]
  if (sets.length < 2) return []
  return sets.map((name) => {
    const scored = s.rows.filter((r) => r.set === name && r.got !== 'RESTING')
    const ok = scored.filter((r) => r.got === r.expected).length
    const pct = scored.length ? ((100 * ok) / scored.length).toFixed(1) : '0'
    const label = name === 'holdout' ? 'Held-out set 1 (written before revision 1)' : name === 'holdout2' ? 'Held-out set 2 (written before revision 2)' : 'Original set'
    return `- ${label}: ${ok}/${scored.length} = ${pct}%`
  })
}

export function evalMarkdown(s: EvalSummary, endpoint: string): string {
  const cols = [...EVAL_LABELS, 'RESTING']
  const pct = s.scored ? ((100 * s.correct) / s.scored).toFixed(1) : '0'
  return [
    '# AI accuracy evaluation',
    '',
    `Run: ${s.runAt} against ${endpoint}`,
    `Cases: ${s.total} (written by the team in student style, not real students). Scored: ${s.scored}. Unscored because AI was resting: ${s.total - s.scored}.`,
    '',
    `- **Label accuracy: ${s.correct}/${s.scored} = ${pct}%**`,
    `- Misconception cases labelled with the right misconception: ${s.misconHit}/${s.misconTotal}`,
    ...setLines(s),
    '',
    'Labels: GF gambler\'s fallacy, REP representativeness, EQ equiprobability, SN small numbers, BR base-rate neglect, CJ conjunction, OK correct idea, OTH other.',
    '',
    '## Confusion matrix (rows = expected, columns = AI label)',
    '',
    `| expected \\ got | ${cols.map((c) => SHORT[c]).join(' | ')} |`,
    `|---|${cols.map(() => '---').join('|')}|`,
    ...EVAL_LABELS.map((e) => `| ${SHORT[e]} | ${cols.map((g) => s.matrix[e][g] || '·').join(' | ')} |`),
    '',
    '## Failures',
    '',
    ...s.rows.filter((r) => r.got !== r.expected).map((r) => `- ${r.id}${r.set?.startsWith('holdout') ? ' (held-out)' : ''}: expected **${r.expected}**, got **${r.got}** — "${r.text}"`),
    '',
  ].join('\n')
}
