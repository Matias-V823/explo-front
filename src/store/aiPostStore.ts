import { create } from 'zustand'
import {
  createAiPost,
  deleteAiPost,
  fetchAiPost,
  fetchAiPostJob,
  fetchAiPostList,
  updateAiPost,
} from '../api/aiPost'
import type { AiPost, AiPostJobStatus, UpdateAiPostPayload } from '../types/aiPost'

const POLL_INTERVAL_MS = 3000
const DONE_STATUSES: AiPostJobStatus[] = ['completed', 'failed', 'not_found']

interface AiPostState {
  selectedFiles: File[]
  contextHint: string
  uploading: boolean
  uploadError: string | null

  activeJobId: string | null
  activePostId: string | null
  jobStatus: AiPostJobStatus | null
  jobProgress: number
  pollingIntervalId: number | null

  currentPost: AiPost | null

  posts: AiPost[]
  historyLoading: boolean
  historyError: string | null

  setFiles: (files: File[]) => void
  removeFile: (index: number) => void
  setContextHint: (hint: string) => void
  submit: () => Promise<void>
  startPolling: (jobId: string) => void
  stopPolling: () => void
  markJobCompleted: (postId: string) => Promise<void>
  savePost: (postId: string, payload: UpdateAiPostPayload) => Promise<void>
  loadHistory: () => Promise<void>
  removePost: (postId: string) => Promise<void>
  reset: () => void
}

export const useAiPostStore = create<AiPostState>((set, get) => ({
  selectedFiles: [],
  contextHint: '',
  uploading: false,
  uploadError: null,

  activeJobId: null,
  activePostId: null,
  jobStatus: null,
  jobProgress: 0,
  pollingIntervalId: null,

  currentPost: null,

  posts: [],
  historyLoading: false,
  historyError: null,

  setFiles: (files) => set({ selectedFiles: files, uploadError: null }),

  removeFile: (index) =>
    set((state) => ({ selectedFiles: state.selectedFiles.filter((_, i) => i !== index) })),

  setContextHint: (hint) => set({ contextHint: hint }),

  submit: async () => {
    const { selectedFiles, contextHint } = get()
    if (selectedFiles.length === 0) return

    set({ uploading: true, uploadError: null, jobStatus: null, jobProgress: 0, currentPost: null })

    try {
      const { postId, jobId } = await createAiPost(selectedFiles, contextHint || undefined)
      set({ activePostId: postId, activeJobId: jobId, uploading: false })
      get().startPolling(jobId)
    } catch (err) {
      set({ uploading: false, uploadError: (err as Error).message })
    }
  },

  startPolling: (jobId) => {
    const id = window.setInterval(async () => {
      try {
        const job = await fetchAiPostJob(jobId)
        set({ jobStatus: job.status, jobProgress: job.progress })

        if (DONE_STATUSES.includes(job.status)) {
          get().stopPolling()
          if (job.status === 'failed') {
            set({ uploadError: job.errorMessage ?? 'Error al procesar el contenido' })
          }
        }
      } catch {
        // La red puede fallar transitoriamente; el WS es el fast-path
      }
    }, POLL_INTERVAL_MS) as unknown as number

    set({ pollingIntervalId: id })
  },

  stopPolling: () => {
    const { pollingIntervalId } = get()
    if (pollingIntervalId !== null) window.clearInterval(pollingIntervalId)
    set({ pollingIntervalId: null })
  },

  markJobCompleted: async (postId) => {
    get().stopPolling()
    set({ jobStatus: 'completed', jobProgress: 100 })
    try {
      const post = await fetchAiPost(postId)
      set({ currentPost: post })
    } catch {
      // El post se puede cargar manualmente desde la UI
    }
  },

  savePost: async (postId, payload) => {
    const updated = await updateAiPost(postId, payload)
    set((state) => ({
      currentPost: state.currentPost?.id === postId ? updated : state.currentPost,
      posts: state.posts.map((p) => (p.id === postId ? updated : p)),
    }))
  },

  loadHistory: async () => {
    set({ historyLoading: true, historyError: null })
    try {
      const { items } = await fetchAiPostList()
      set({ posts: items })
    } catch (err) {
      set({ historyError: (err as Error).message })
    } finally {
      set({ historyLoading: false })
    }
  },

  removePost: async (postId) => {
    await deleteAiPost(postId)
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== postId),
      currentPost: state.currentPost?.id === postId ? null : state.currentPost,
    }))
  },

  reset: () => {
    get().stopPolling()
    set({
      selectedFiles: [],
      contextHint: '',
      uploading: false,
      uploadError: null,
      activeJobId: null,
      activePostId: null,
      jobStatus: null,
      jobProgress: 0,
      currentPost: null,
    })
  },
}))
