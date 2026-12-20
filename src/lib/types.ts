export type FamilyId =
  | 'gamblers'
  | 'representativeness'
  | 'equiprobability'
  | 'small_numbers'
  | 'base_rate'
  | 'conjunction'

export type Confidence = 'guess' | 'fairly' | 'very'

export interface Option {
  id: string
  text: string
  correct: boolean
}

export interface Reason {
  id: string
  text: string
  maps_to: FamilyId | 'correct'
  source: string
}

export interface Item {
  id: string
  family: FamilyId
  role: 'check' | 'recheck'
  prompt: string
  options: Option[]
  reasons: Reason[]
  explain: string
}

export interface Family {
  id: FamilyId
  name: string
  short: string
  belief: string
  idea: string
  sources: string[]
}

export interface Response {
  answerId: string
  reasonId: string
  confidence: Confidence
}

export type Status = 'understands' | 'fragile' | 'misconception' | 'unknown'

export interface ItemResult {
  itemId: string
  status: Status
  /** Family the result counts toward (the misconception's family when status is misconception). */
  family: FamilyId
  misconception: FamilyId | null
  answerCorrect: boolean
  reasonCorrect: boolean
  /** Correct answer reached through a misconception reason (highlighted on the result page). */
  rightAnswerWrongReason: boolean
}
