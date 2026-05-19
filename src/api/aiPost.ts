import { apiFetch } from './client'
import type {
  AiPost,
  AiPostJob,
  AiPostListResponse,
  CreateAiPostResponse,
  UpdateAiPostPayload,
} from '../types/aiPost'

export async function createAiPost(
  files: File[],
  contextHint?: string,
): Promise<CreateAiPostResponse> {
  const body = new FormData()
  for (const file of files) {
    body.append('files', file)
  }
  if (contextHint) body.append('contextHint', contextHint)

  const res = await apiFetch('/ai-post/upload-media', { method: 'POST', body })
  if (!res.ok) throw new Error('Error al subir los archivos')
  return res.json() as Promise<CreateAiPostResponse>
}

export async function fetchAiPostJob(jobId: string): Promise<AiPostJob> {
  const res = await apiFetch(`/ai-post/job/${jobId}`)
  if (!res.ok) throw new Error('Error al obtener estado del job')
  return res.json() as Promise<AiPostJob>
}

export async function fetchAiPost(postId: string): Promise<AiPost> {
  const res = await apiFetch(`/ai-post/${postId}`)
  if (!res.ok) throw new Error('Post no encontrado')
  return res.json() as Promise<AiPost>
}

export async function fetchAiPostList(page = 1, limit = 10): Promise<AiPostListResponse> {
  const res = await apiFetch(`/ai-post?page=${page}&limit=${limit}`)
  if (!res.ok) throw new Error('Error al cargar el historial')
  return res.json() as Promise<AiPostListResponse>
}

export async function updateAiPost(postId: string, payload: UpdateAiPostPayload): Promise<AiPost> {
  const res = await apiFetch(`/ai-post/${postId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Error al guardar los cambios')
  return res.json() as Promise<AiPost>
}

export async function deleteAiPost(postId: string): Promise<void> {
  const res = await apiFetch(`/ai-post/${postId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Error al eliminar el post')
}
