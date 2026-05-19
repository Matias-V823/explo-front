import { CheckCircle, Clock, Loader, XCircle } from 'lucide-react'
import type { PublicationLog, SocialPlatform } from '../../types/social'

const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  tiktok: 'TikTok',
  facebook: 'Facebook',
}

const STATUS_CONFIG = {
  pending: { icon: Clock, color: 'text-ink-3', bg: 'bg-zinc-100', label: 'Pendiente' },
  publishing: { icon: Loader, color: 'text-sky-600', bg: 'bg-sky-50', label: 'Publicando...' },
  published: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Publicado' },
  failed: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Error' },
}

interface Props {
  logs: PublicationLog[]
}

export default function PublicationStatusBadge({ logs }: Props) {
  if (logs.length === 0) return null

  return (
    <div className="space-y-2">
      {logs.map((log) => {
        const config = STATUS_CONFIG[log.status]
        const StatusIcon = config.icon
        const isLoading = log.status === 'publishing'

        return (
          <div
            key={log.id}
            className={`flex items-start gap-3 rounded-[10px] px-3.5 py-2.5 ${config.bg}`}
          >
            <StatusIcon
              size={15}
              className={`mt-0.5 shrink-0 ${config.color} ${isLoading ? 'animate-spin' : ''}`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-semibold ${config.color}`}>
                  {PLATFORM_LABELS[log.platform]}
                </span>
                <span className={`text-xs ${config.color}`}>{config.label}</span>
              </div>
              {log.platformPostUrl && (
                <a
                  href={log.platformPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block truncate text-xs text-ink-3 underline hover:text-ink"
                >
                  Ver publicación
                </a>
              )}
              {log.errorMessage && (
                <p className="mt-0.5 text-xs text-red-600">{log.errorMessage}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
