export type SocialPlatform = 'tiktok' | 'facebook'

export interface SocialAccount {
  id: string
  platform: SocialPlatform
  platformUserId: string
  platformUsername: string | null
  platformAvatarUrl: string | null
  isActive: boolean
  tokenExpiresAt: string | null
  scopes: string | null
  createdAt: string
}

export type PublicationStatus = 'pending' | 'publishing' | 'published' | 'failed'

export interface PublicationLog {
  id: string
  platform: SocialPlatform
  status: PublicationStatus
  platformPostId: string | null
  platformPostUrl: string | null
  errorMessage: string | null
  publishedAt: string | null
  createdAt?: string
}

export interface TikTokScene {
  timestamp: string
  description: string
  overlayText?: string
}

export interface TikTokContent {
  script: string
  scenes: TikTokScene[]
  musicSuggestion: string
  duration: number
  caption: string
  hashtags: string[]
}

export interface FacebookContent {
  title: string
  description: string
  price?: string
  category?: string
  tags: string[]
  callToAction: string
}

export interface PlatformContent {
  tiktok?: TikTokContent
  facebook?: FacebookContent
}

export interface OAuthInitResponse {
  redirectUrl: string
}
