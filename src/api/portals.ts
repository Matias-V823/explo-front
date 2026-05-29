import type {
  PortalConnection,
  PortalPublication,
  PublishListingPayload,
  ConnectPortalPayload,
  ConnectPortalResponse,
  PortalId,
} from '../types/portals'

let mockConnections: PortalConnection[] = [
  { portalId: 'mercadolibre', status: 'connected', accountEmail: 'agente@ejemplo.cl', connectedAt: '2025-03-15T10:00:00Z' },
  { portalId: 'portal-inmobiliario', status: 'disconnected', accountEmail: null, connectedAt: null },
  { portalId: 'yapo', status: 'connected', accountEmail: 'agente@gmail.com', connectedAt: '2025-04-20T14:30:00Z' },
  { portalId: 'toctoc', status: 'disconnected', accountEmail: null, connectedAt: null },
  { portalId: 'propiedades-com', status: 'disconnected', accountEmail: null, connectedAt: null },
]

const mockPublications = new Map<number, PortalPublication[]>()

export async function fetchPortalConnections(): Promise<PortalConnection[]> {
  await new Promise(r => setTimeout(r, 300))
  return [...mockConnections]
}

export async function connectPortal(payload: ConnectPortalPayload): Promise<ConnectPortalResponse> {
  await new Promise(r => setTimeout(r, 700))
  if (!payload.username && payload.portalId !== 'mercadolibre' && payload.portalId !== 'portal-inmobiliario') {
    throw new Error('Credenciales requeridas')
  }
  const newConn: PortalConnection = {
    portalId: payload.portalId,
    status: 'connected',
    accountEmail: payload.username ?? 'usuario@ejemplo.cl',
    connectedAt: new Date().toISOString(),
  }
  mockConnections = mockConnections.map(c => c.portalId === payload.portalId ? newConn : c)
  return { type: 'success', connection: newConn }
}

export async function disconnectPortal(portalId: PortalId): Promise<void> {
  await new Promise(r => setTimeout(r, 400))
  mockConnections = mockConnections.map(c =>
    c.portalId === portalId
      ? { ...c, status: 'disconnected', accountEmail: null, connectedAt: null }
      : c
  )
}

export async function fetchPropertyPublications(propertyId: number): Promise<PortalPublication[]> {
  await new Promise(r => setTimeout(r, 300))
  return mockPublications.get(propertyId) ?? []
}

export async function publishToPortals(payload: PublishListingPayload): Promise<PortalPublication[]> {
  await new Promise(r => setTimeout(r, 900))
  const created: PortalPublication[] = payload.portalIds.map(portalId => ({
    id: `${portalId}-${payload.propertyId}-${Date.now()}`,
    portalId,
    propertyId: payload.propertyId,
    status: 'publicado' as const,
    externalUrl: `https://${portalId}.cl/propiedades/${payload.propertyId}`,
    publishedAt: new Date().toISOString(),
    errorMessage: null,
    title: payload.listings[portalId]?.title ?? null,
  }))
  const existing = mockPublications.get(payload.propertyId) ?? []
  mockPublications.set(payload.propertyId, [
    ...existing.filter(p => !payload.portalIds.includes(p.portalId)),
    ...created,
  ])
  return created
}

export async function syncPublication(publicationId: string): Promise<PortalPublication> {
  await new Promise(r => setTimeout(r, 500))
  for (const pubs of mockPublications.values()) {
    const found = pubs.find(p => p.id === publicationId)
    if (found) return { ...found, publishedAt: new Date().toISOString() }
  }
  throw new Error('Publicación no encontrada')
}
