import { create } from 'zustand'
import {
  fetchCampaigns,
  createCampaign,
  deleteCampaign,
  updateCampaign,
  sendCampaignNow,
} from '../api/communications'
import type { Campaign, CreateCampaignPayload } from '../types/communications'

interface CommunicationsState {
  campaigns: Campaign[]
  loading: boolean
  loadCampaigns: () => Promise<void>
  addCampaign: (payload: CreateCampaignPayload) => Promise<void>
  removeCampaign: (id: string) => Promise<void>
  toggleCampaign: (id: string) => Promise<void>
  sendCampaignNow: (id: string) => Promise<void>
}

export const useCommunicationsStore = create<CommunicationsState>((set, get) => ({
  campaigns: [],
  loading: false,

  loadCampaigns: async () => {
    set({ loading: true })
    try {
      const campaigns = await fetchCampaigns()
      set({ campaigns })
    } finally {
      set({ loading: false })
    }
  },

  addCampaign: async (payload) => {
    const campaign = await createCampaign(payload)
    set((state) => ({ campaigns: [campaign, ...state.campaigns] }))
  },

  removeCampaign: async (id) => {
    await deleteCampaign(id)
    set((state) => ({ campaigns: state.campaigns.filter((c) => c.id !== id) }))
  },

  toggleCampaign: async (id) => {
    const campaign = get().campaigns.find((c) => c.id === id)
    if (!campaign || (campaign.status !== 'active' && campaign.status !== 'paused')) return
    const newStatus = campaign.status === 'active' ? 'paused' : 'active'
    const updated = await updateCampaign(id, { status: newStatus })
    set((state) => ({
      campaigns: state.campaigns.map((c) => (c.id === id ? updated : c)),
    }))
  },

  sendCampaignNow: async (id) => {
    const updated = await sendCampaignNow(id)
    set((state) => ({
      campaigns: state.campaigns.map((c) => (c.id === id ? updated : c)),
    }))
  },
}))
