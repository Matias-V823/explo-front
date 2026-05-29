export type PortalId =
  | 'mercadolibre'
  | 'portal-inmobiliario'
  | 'yapo'
  | 'toctoc'
  | 'propiedades-com'

export type PortalAuthType = 'oauth' | 'credentials'
export type PortalConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error'
export type PortalPublicationStatus = 'no-publicado' | 'publicado' | 'pendiente' | 'error'

export interface PortalDefinition {
  id: PortalId
  name: string
  authType: PortalAuthType
  supportedListingTypes: Array<'arriendo' | 'venta'>
  color: string
  initials: string
}

export interface PortalConnection {
  portalId: PortalId
  status: PortalConnectionStatus
  accountEmail: string | null
  connectedAt: string | null
}

export interface PortalPublication {
  id: string
  portalId: PortalId
  propertyId: number
  status: PortalPublicationStatus
  externalUrl: string | null
  publishedAt: string | null
  errorMessage: string | null
  title: string | null
}

export interface PublishListingPayload {
  portalIds: PortalId[]
  propertyId: number
  listings: Partial<Record<PortalId, {
    title: string
    description: string
    price: number
    imageUrls: string[]
  }>>
}

export interface ConnectPortalPayload {
  portalId: PortalId
  username?: string
  password?: string
}

export interface ConnectPortalResponse {
  type: 'redirect' | 'success'
  redirectUrl?: string
  connection?: PortalConnection
}

export const PORTAL_COLORS: Record<PortalId, string> = {
  'mercadolibre': '#FFE400',
  'portal-inmobiliario': '#FF5722',
  'yapo': '#0095FF',
  'toctoc': '#00B05A',
  'propiedades-com': '#7B44F2',
}

export const PORTAL_DEFINITIONS: PortalDefinition[] = [
  {
    id: 'mercadolibre',
    name: 'Mercado Libre',
    authType: 'oauth',
    supportedListingTypes: ['arriendo', 'venta'],
    color: '#FFE400',
    initials: 'ML',
  },
  {
    id: 'portal-inmobiliario',
    name: 'Portal Inmobiliario',
    authType: 'oauth',
    supportedListingTypes: ['arriendo', 'venta'],
    color: '#FF5722',
    initials: 'PI',
  },
  {
    id: 'yapo',
    name: 'Yapo.cl',
    authType: 'credentials',
    supportedListingTypes: ['arriendo', 'venta'],
    color: '#0095FF',
    initials: 'YP',
  },
  {
    id: 'toctoc',
    name: 'Toctoc.com',
    authType: 'credentials',
    supportedListingTypes: ['arriendo', 'venta'],
    color: '#00B05A',
    initials: 'TT',
  },
  {
    id: 'propiedades-com',
    name: 'Propiedades.com',
    authType: 'credentials',
    supportedListingTypes: ['venta'],
    color: '#7B44F2',
    initials: 'PC',
  },
]
