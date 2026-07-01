export function isDemoMode(): boolean {
  return import.meta.env.VITE_DEMO_MODE === 'true'
}

export const DEMO_PASSWORD = 'Password123!'
