import { create } from 'zustand'
import {
  disconnectSocialAccount,
  fetchPublicationLogs,
  fetchSocialAccounts,
  generatePlatformContent,
  getOAuthInitUrl,
  publishPost,
} from '../api/social'
import type { PublicationLog, SocialAccount, SocialPlatform } from '../types/social'
import type { AiPost } from '../types/aiPost'

interface SocialState {
  accounts: SocialAccount[]
  accountsLoading: boolean
  accountsError: string | null

  publishingPlatforms: SocialPlatform[]
  publishLogs: PublicationLog[]
  publishError: string | null
  isPublishing: boolean

  generatingPlatforms: SocialPlatform[]
  isGeneratingContent: boolean
  generateError: string | null

  loadAccounts: () => Promise<void>
  disconnect: (id: string) => Promise<void>
  openOAuth: (platform: SocialPlatform) => Promise<void>
  isConnected: (platform: SocialPlatform) => boolean
  getAccount: (platform: SocialPlatform) => SocialAccount | undefined

  publish: (aiPostId: string, platforms: SocialPlatform[]) => Promise<PublicationLog[]>
  loadLogs: (aiPostId: string) => Promise<void>
  clearPublishState: () => void

  generateContent: (aiPostId: string, platforms: SocialPlatform[]) => Promise<AiPost>
}

export const useSocialStore = create<SocialState>((set, get) => ({
  accounts: [],
  accountsLoading: false,
  accountsError: null,

  publishingPlatforms: [],
  publishLogs: [],
  publishError: null,
  isPublishing: false,

  generatingPlatforms: [],
  isGeneratingContent: false,
  generateError: null,

  loadAccounts: async () => {
    set({ accountsLoading: true, accountsError: null })
    try {
      const accounts = await fetchSocialAccounts()
      set({ accounts })
    } catch (err) {
      set({ accountsError: (err as Error).message })
    } finally {
      set({ accountsLoading: false })
    }
  },

  disconnect: async (id) => {
    await disconnectSocialAccount(id)
    set((state) => ({ accounts: state.accounts.filter((a) => a.id !== id) }))
  },

  openOAuth: async (platform) => {
    const { redirectUrl } = await getOAuthInitUrl(platform)
    window.location.href = redirectUrl
  },

  isConnected: (platform) => {
    return get().accounts.some((a) => a.platform === platform && a.isActive)
  },

  getAccount: (platform) => {
    return get().accounts.find((a) => a.platform === platform && a.isActive)
  },

  publish: async (aiPostId, platforms) => {
    set({ isPublishing: true, publishError: null, publishingPlatforms: platforms })
    try {
      const logs = await publishPost(aiPostId, platforms)
      set({ publishLogs: logs })
      return logs
    } catch (err) {
      set({ publishError: (err as Error).message })
      return []
    } finally {
      set({ isPublishing: false, publishingPlatforms: [] })
    }
  },

  loadLogs: async (aiPostId) => {
    const logs = await fetchPublicationLogs(aiPostId)
    set({ publishLogs: logs })
  },

  clearPublishState: () => {
    set({ publishLogs: [], publishError: null, isPublishing: false })
  },

  generateContent: async (aiPostId, platforms) => {
    set({ isGeneratingContent: true, generateError: null, generatingPlatforms: platforms })
    try {
      const updatedPost = await generatePlatformContent(aiPostId, platforms)
      return updatedPost
    } catch (err) {
      set({ generateError: (err as Error).message })
      throw err
    } finally {
      set({ isGeneratingContent: false, generatingPlatforms: [] })
    }
  },
}))
