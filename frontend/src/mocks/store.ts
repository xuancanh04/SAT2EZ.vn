import { createSeedDatabase, type MockDatabase } from './seedData'

const STORAGE_KEY = 'sat2ez-mock-db'

let db: MockDatabase | null = null

function loadFromStorage(): MockDatabase | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as MockDatabase
  } catch {
    return null
  }
}

function saveToStorage(): void {
  if (!db) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // quota exceeded — keep in memory only
  }
}

export function getMockDb(): MockDatabase {
  if (!db) {
    db = loadFromStorage() ?? createSeedDatabase()
  }
  return db
}

export function persistMockDb(): void {
  saveToStorage()
}

export function resetMockDb(): void {
  db = createSeedDatabase()
  saveToStorage()
}

export function mutateMockDb(mutator: (database: MockDatabase) => void): MockDatabase {
  const database = getMockDb()
  mutator(database)
  saveToStorage()
  return database
}
