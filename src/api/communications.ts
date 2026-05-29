import { apiFetch } from './client'
import type { Campaign, CreateCampaignPayload } from '../types/communications'

interface BackendCampaign {
  id: string
  title: string
  subject: string
  body?: string
  recipients: string[]
  category: string
  scheduleConfig: {
    type: string
    frequency?: string
    date?: string
    dayOfMonth?: number
    month?: number
  }
  status: string
  nextSend?: string
  lastSent?: string
  sentCount: number
  createdAt: string
}

function mapCampaign(raw: BackendCampaign): Campaign {
  return raw as unknown as Campaign
}

export async function fetchCampaigns(): Promise<Campaign[]> {
  const res = await apiFetch('/campaigns')
  if (!res.ok) throw new Error('No se pudo obtener las campañas')
  const data: BackendCampaign[] = await res.json()
  return data.map(mapCampaign)
}

export async function createCampaign(payload: CreateCampaignPayload): Promise<Campaign> {
  const res = await apiFetch('/campaigns', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string }
    throw new Error(err.message ?? 'Error al crear la campaña')
  }
  return mapCampaign(await res.json())
}

export async function updateCampaign(id: string, patch: Partial<Campaign>): Promise<Campaign> {
  const res = await apiFetch(`/campaigns/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string }
    throw new Error(err.message ?? 'Error al actualizar la campaña')
  }
  return mapCampaign(await res.json())
}

export async function deleteCampaign(id: string): Promise<void> {
  const res = await apiFetch(`/campaigns/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Error al eliminar la campaña')
}

export async function sendCampaignNow(id: string): Promise<Campaign> {
  const res = await apiFetch(`/campaigns/${id}/send`, { method: 'POST' })
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string }
    throw new Error(err.message ?? 'Error al enviar la campaña')
  }
  return mapCampaign(await res.json())
}
