import { apiFetch } from './client'
import type {
  OAuthInitResponse,
  PublicationLog,
  SocialAccount,
  SocialPlatform,
} from '../types/social'

export async function fetchSocialAccounts(): Promise<SocialAccount[]> {
  const res = await apiFetch('/social-accounts')
  if (!res.ok) throw new Error('Error al cargar cuentas conectadas')
  return res.json()
}

export async function disconnectSocialAccount(id: string): Promise<void> {
  const res = await apiFetch(`/social-accounts/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Error al desconectar cuenta')
}

export async function getOAuthInitUrl(platform: SocialPlatform): Promise<OAuthInitResponse> {
  const res = await apiFetch(`/social-accounts/oauth/${platform}`)
  if (!res.ok) throw new Error(`Error al iniciar OAuth para ${platform}`)
  return res.json()
}

export async function publishPost(
  aiPostId: string,
  platforms: SocialPlatform[],
): Promise<PublicationLog[]> {
  const res = await apiFetch(`/social-publisher/${aiPostId}/publish`, {
    method: 'POST',
    body: JSON.stringify({ platforms }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { message?: string }).message ?? 'Error al publicar')
  }
  return res.json()
}

export async function fetchPublicationLogs(aiPostId: string): Promise<PublicationLog[]> {
  const res = await apiFetch(`/social-publisher/${aiPostId}/logs`)
  if (!res.ok) throw new Error('Error al cargar historial de publicaciones')
  return res.json()
}

export async function generatePlatformContent(
  aiPostId: string,
  platforms: SocialPlatform[],
): Promise<import('../types/aiPost').AiPost> {
  const res = await apiFetch(`/ai-post/${aiPostId}/platform-content`, {
    method: 'POST',
    body: JSON.stringify({ platforms }),
  })
  if (!res.ok) throw new Error('Error al generar contenido para plataformas')
  return res.json()
}
