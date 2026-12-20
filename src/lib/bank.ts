import bank from '../content/items.json'
import type { Family, FamilyId, Item } from './types'

export const FAMILIES = bank.families as Family[]
export const ITEMS = bank.items as Item[]
export const SOURCES = bank.sources as Record<string, string>

export const CHECK_ITEMS = ITEMS.filter((i) => i.role === 'check')
export const RECHECK_ITEMS = ITEMS.filter((i) => i.role === 'recheck')

export const familyById = (id: FamilyId) => FAMILIES.find((f) => f.id === id)!
export const itemById = (id: string) => ITEMS.find((i) => i.id === id)!
export const recheckFor = (family: FamilyId) => RECHECK_ITEMS.find((i) => i.family === family)!
