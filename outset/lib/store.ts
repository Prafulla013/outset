'use client'

import { create } from 'zustand'
import { produce } from 'immer'
import { RECOVERY_WINDOW_MS, SEEN_KEY, SESSION_ID } from './brand'
import { db } from './db'
import { createDefaultDocument } from './defaults'
import { isPristineSample } from './samples'
import type { AtsReport, ResumeDocument } from '@/types/resume'

const HISTORY_LIMIT = 50
const COALESCE_WINDOW_MS = 700
const SAVE_DELAY_MS = 300

type SaveState = 'idle' | 'saving' | 'saved'
type Arrival = 'fresh' | 'restored' | 'expired'

interface StudioState {
  doc: ResumeDocument
  past: ResumeDocument[]
  future: ResumeDocument[]
  hydrated: boolean
  arrival: Arrival
  pageCount: number
  report: AtsReport | null
  jobDescription: string
  notice: string
  saveState: SaveState
  savedAt: number | null
  setNotice: (text: string) => void
  update: (recipe: (draft: ResumeDocument) => void, coalesceKey?: string) => void
  undo: () => void
  redo: () => void
  load: (doc: ResumeDocument) => void
  startFresh: () => void
  hydrate: () => Promise<void>
  saveNow: () => Promise<void>
  setPageCount: (count: number) => void
  setReport: (report: AtsReport | null) => void
  setJobDescription: (text: string) => void
}

let lastKey: string | null = null
let lastAt = 0

const persist = async () => {
  const { doc } = useStudio.getState()
  const updatedAt = Date.now()
  useStudio.setState({ saveState: 'saving' })
  try {
    await db.session.put({ id: SESSION_ID, doc: { ...doc, meta: { ...doc.meta, updatedAt } }, updatedAt })
    localStorage.setItem(SEEN_KEY, String(updatedAt))
    useStudio.setState({ saveState: 'saved', savedAt: updatedAt })
  } catch {
    useStudio.setState({ saveState: 'idle' })
  }
}

export const useStudio = create<StudioState>((set, get) => ({
  doc: createDefaultDocument(),
  past: [],
  future: [],
  hydrated: false,
  arrival: 'fresh',
  pageCount: 1,
  report: null,
  jobDescription: '',
  notice: '',
  saveState: 'idle',
  savedAt: null,
  setNotice: (text) => set({ notice: text }),

  update: (recipe, coalesceKey) => {
    const { doc, past } = get()
    const next = produce(doc, recipe)
    if (next === doc) return
    const now = Date.now()
    const merge = Boolean(coalesceKey) && coalesceKey === lastKey && now - lastAt < COALESCE_WINDOW_MS
    lastKey = coalesceKey ?? null
    lastAt = now
    set({ doc: next, past: merge ? past : [...past, doc].slice(-HISTORY_LIMIT), future: [], report: null })
  },

  undo: () => {
    const { past, future, doc } = get()
    const previous = past[past.length - 1]
    if (!previous) return
    lastKey = null
    set({ doc: previous, past: past.slice(0, -1), future: [doc, ...future].slice(0, HISTORY_LIMIT), report: null })
  },

  redo: () => {
    const { past, future, doc } = get()
    const [next, ...rest] = future
    if (!next) return
    lastKey = null
    set({ doc: next, past: [...past, doc].slice(-HISTORY_LIMIT), future: rest, report: null })
  },

  load: (doc) => {
    lastKey = null
    set({ doc, past: [], future: [], report: null })
  },

  startFresh: () => {
    lastKey = null
    set({ doc: createDefaultDocument(), past: [], future: [], report: null })
  },

  hydrate: async () => {
    const row = await db.session.get(SESSION_ID)
    const seen = Number(localStorage.getItem(SEEN_KEY) ?? 0)
    const lastActive = Math.max(seen, row?.updatedAt ?? 0)
    const alive = Boolean(row) && Date.now() - lastActive <= RECOVERY_WINDOW_MS

    if (row && alive) {
      set({ doc: row.doc, hydrated: true, arrival: isPristineSample(row.doc) ? 'fresh' : 'restored' })
      return
    }

    const hadWork = Boolean(row) && !isPristineSample(row!.doc)
    if (row) await db.session.clear()
    set({ doc: createDefaultDocument(), hydrated: true, arrival: hadWork ? 'expired' : 'fresh' })
  },

  saveNow: () => persist(),

  setPageCount: (count) => set({ pageCount: count }),
  setReport: (report) => set({ report }),
  setJobDescription: (text) => set({ jobDescription: text })
}))

if (typeof window !== 'undefined') {
  let timer: ReturnType<typeof setTimeout> | undefined
  useStudio.subscribe((state, previous) => {
    if (!state.hydrated || state.doc === previous.doc) return
    clearTimeout(timer)
    timer = setTimeout(() => void persist(), SAVE_DELAY_MS)
  })
}
