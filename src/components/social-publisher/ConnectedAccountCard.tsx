import { Link, Unlink } from 'lucide-react'
import type { SocialAccount, SocialPlatform } from '../../types/social'

const PLATFORM_CONFIG: Record<
  SocialPlatform,
  { label: string; color: string; bg: string; icon: string; description: string }
> = {
  tiktok: {
    label: 'TikTok',
    color: 'text-[#fe2c55]',
    bg: 'bg-[#fe2c55]/10',
    icon: '♪',
    description: 'Publica videos y fotos directamente en tu perfil de TikTok',
  },
  facebook: {
    label: 'Facebook',
    color: 'text-[#1877f2]',
    bg: 'bg-[#1877f2]/10',
    icon: 'f',
    description: 'Publica en tus Páginas de Facebook con fotos y videos',
  },
}

interface Props {
  platform: SocialPlatform
  account?: SocialAccount
  onConnect: (platform: SocialPlatform) => void
  onDisconnect: (id: string) => void
  loading?: boolean
}

export default function ConnectedAccountCard({ platform, account, onConnect, onDisconnect, loading }: Props) {
  const config = PLATFORM_CONFIG[platform]
  const isConnected = !!account

  function handleAction() {
    if (isConnected) {
      onDisconnect(account!.id)
    } else {
      onConnect(platform)
    }
  }

  return (
    <div className="flex items-start gap-4 rounded-xl border border-[rgba(0,0,0,0.08)] bg-white p-5">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${config.bg} ${config.color}`}>
        {config.icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink">{config.label}</span>
          {isConnected && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Conectado
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-ink-3">{config.description}</p>

        {isConnected && account.platformUsername && (
          <p className="mt-1.5 text-xs font-medium text-ink-3">
            @{account.platformUsername}
          </p>
        )}

        {isConnected && account.tokenExpiresAt && (
          <p className="mt-0.5 text-[11px] text-ink-4">
            Token expira:{' '}
            {new Date(account.tokenExpiresAt).toLocaleDateString('es-CL', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleAction}
        disabled={loading}
        className={[
          'flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] px-4 text-xs font-semibold transition-all disabled:opacity-50',
          isConnected
            ? 'border border-[rgba(0,0,0,0.1)] text-ink-3 hover:border-red-200 hover:bg-red-50 hover:text-red-600'
            : 'bg-ink text-white hover:bg-ink-2 active:bg-ink',
        ].join(' ')}
      >
        {isConnected ? (
          <>
            <Unlink size={13} />
            Desconectar
          </>
        ) : (
          <>
            <Link size={13} />
            Conectar
          </>
        )}
      </button>
    </div>
  )
}
