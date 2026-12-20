export interface ApiFamily {
  id: string
  name: string
  belief: string
  idea: string
}

export interface ApiItem {
  prompt: string
  family: string
  correctAnswer: string
  correctReason: string
  reasons: { text: string; maps_to: string }[]
}

export interface ApiBank {
  families: ApiFamily[]
  items: Record<string, ApiItem>
}

interface RawBank {
  families: { id: string; name: string; belief: string; idea: string }[]
  items: {
    id: string
    family: string
    prompt: string
    options: { text: string; correct: boolean }[]
    reasons: { text: string; maps_to: string }[]
  }[]
}

export function buildApiBank(bank: RawBank): ApiBank {
  return {
    families: bank.families.map(({ id, name, belief, idea }) => ({ id, name, belief, idea })),
    items: Object.fromEntries(
      bank.items.map((i) => [
        i.id,
        {
          prompt: i.prompt,
          family: i.family,
          correctAnswer: i.options.find((o) => o.correct)!.text,
          correctReason: i.reasons.find((r) => r.maps_to === 'correct')!.text,
          reasons: i.reasons.map(({ text, maps_to }) => ({ text, maps_to })),
        },
      ]),
    ),
  }
}
