import type { Campaign, CreateCampaignPayload } from '../types/communications'

const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    title: 'Recordatorio pago arriendo',
    subject: 'Tu pago vence el 1ro',
    recipients: ['arrendatario'],
    category: 'pago',
    scheduleConfig: { type: 'recurring', frequency: 'monthly', dayOfMonth: 1 },
    status: 'active',
    nextSend: '2026-06-01',
    sentCount: 127,
    createdAt: '2026-01-01',
  },
  {
    id: '2',
    title: 'Renovación de contratos Q2',
    subject: 'Tu contrato está próximo a vencer',
    recipients: ['arrendatario', 'propietario'],
    category: 'contrato',
    scheduleConfig: { type: 'one-time', date: '2026-06-15' },
    status: 'scheduled',
    sentCount: 0,
    createdAt: '2026-05-01',
  },
  {
    id: '3',
    title: 'Nuevos impuestos propietarios 2026',
    subject: 'Cambios tributarios que afectan tu propiedad',
    recipients: ['propietario'],
    category: 'impuesto',
    scheduleConfig: { type: 'one-time', date: '2026-05-20' },
    status: 'sent',
    sentCount: 48,
    lastSent: '2026-05-20',
    createdAt: '2026-04-15',
  },
  {
    id: '4',
    title: 'Mantención anual calefacción',
    subject: 'Mantención programada para tu unidad',
    recipients: ['arrendatario'],
    category: 'mantención',
    scheduleConfig: { type: 'recurring', frequency: 'yearly', month: 6 },
    status: 'active',
    nextSend: '2026-06-10',
    sentCount: 34,
    createdAt: '2026-01-10',
  },
  {
    id: '5',
    title: 'Bienvenida nuevos arrendatarios',
    subject: 'Bienvenido a tu nuevo hogar',
    recipients: ['arrendatario'],
    category: 'bienvenida',
    scheduleConfig: { type: 'one-time', date: '2026-05-28' },
    status: 'sent',
    sentCount: 3,
    lastSent: '2026-05-28',
    createdAt: '2026-05-27',
  },
]

export async function fetchCampaigns(): Promise<Campaign[]> {
  return Promise.resolve([...MOCK_CAMPAIGNS])
}

export async function createCampaign(payload: CreateCampaignPayload): Promise<Campaign> {
  const campaign: Campaign = {
    ...payload,
    id: Date.now().toString(),
    status: payload.scheduleConfig.type === 'recurring' ? 'active' : 'scheduled',
    sentCount: 0,
    createdAt: new Date().toISOString().slice(0, 10),
    nextSend: payload.scheduleConfig.type === 'one-time' ? payload.scheduleConfig.date : undefined,
  }
  MOCK_CAMPAIGNS.unshift(campaign)
  return Promise.resolve({ ...campaign })
}

export async function deleteCampaign(id: string): Promise<void> {
  const idx = MOCK_CAMPAIGNS.findIndex((c) => c.id === id)
  if (idx !== -1) MOCK_CAMPAIGNS.splice(idx, 1)
  return Promise.resolve()
}

export async function updateCampaign(id: string, patch: Partial<Campaign>): Promise<Campaign> {
  const idx = MOCK_CAMPAIGNS.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error('Campaign not found')
  MOCK_CAMPAIGNS[idx] = { ...MOCK_CAMPAIGNS[idx], ...patch }
  return Promise.resolve({ ...MOCK_CAMPAIGNS[idx] })
}
