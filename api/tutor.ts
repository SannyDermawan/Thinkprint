import { handleTutor } from './_lib/handlers.js'

export const config = { maxDuration: 15 }

export function POST(request: Request) {
  return handleTutor(request)
}
