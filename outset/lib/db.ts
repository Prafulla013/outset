import Dexie, { type EntityTable } from 'dexie'
import type { SessionRow } from '@/types/resume'

type OutsetDb = Dexie & { session: EntityTable<SessionRow, 'id'> }

export const db = new Dexie('outset-session') as OutsetDb

db.version(1).stores({ session: 'id, updatedAt' })
