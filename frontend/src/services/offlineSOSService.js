import { openDB } from 'idb'

const DB_NAME = 'resqai-offline-db'
const STORE_NAME = 'pending-sos'

const dbPromise = openDB(DB_NAME, 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME, {
        keyPath: 'local_id',
      })
    }
  },
})

// Save SOS locally
export async function saveOfflineSOS(payload) {
  const db = await dbPromise

  const request = {
    ...payload,
    local_id: crypto.randomUUID(),
    sync_status: 'pending',
    created_offline_at: new Date().toISOString(),
  }

  await db.add(STORE_NAME, request)

  return request
}

// Get all pending SOS requests
export async function getPendingSOS() {
  const db = await dbPromise
  return db.getAll(STORE_NAME)
}

// Delete after successful server submission
export async function deleteOfflineSOS(localId) {
  const db = await dbPromise
  return db.delete(STORE_NAME, localId)
}

// Count pending requests
export async function getPendingSOSCount() {
  const db = await dbPromise
  return db.count(STORE_NAME)
}