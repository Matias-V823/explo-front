export type AiPostJobStatus =
  | 'waiting'
  | 'active'
  | 'completed'
  | 'failed'
  | 'delayed'
  | 'not_found'

export interface AiPostJob {
  status: AiPostJobStatus
  progress: number
  errorMessage?: string | null
}

export interface AiPost {
  id: string
  mediaUrls: string[]
  title: string | null
  description: string | null
  hashtags: string[] | null
  socialCopy: string | null
  processedVideoUrl: string | null
  hasVideo: boolean
  contextHint: string | null
  bullJobId: string | null
  platformContent: import('./social').PlatformContent | null
  createdAt: string
  updatedAt: string
}

export interface CreateAiPostResponse {
  postId: string
  jobId: string
}

export interface AiPostListResponse {
  items: AiPost[]
  total: number
}

export interface UpdateAiPostPayload {
  title?: string
  description?: string
  hashtags?: string[]
  socialCopy?: string
}
