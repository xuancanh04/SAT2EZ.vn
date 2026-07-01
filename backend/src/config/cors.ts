import { env } from './env.js'

export function getAllowedOrigins(): string[] {
  const fromEnv = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [env.FRONTEND_URL]

  const origins = new Set(fromEnv)

  if (env.NODE_ENV === 'development') {
    origins.add('http://localhost:5173')
    origins.add('http://127.0.0.1:5173')
  }

  return [...origins]
}

export function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return true
  return getAllowedOrigins().includes(origin)
}
