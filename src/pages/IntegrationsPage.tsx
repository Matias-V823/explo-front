import { CheckCircle, Link, XCircle } from 'lucide-react'
import { useIntegrations } from '../hooks/useIntegrations'
import ConnectedAccountCard from '../components/social-publisher/ConnectedAccountCard'
import type { SocialPlatform } from '../types/social'

const PLATFORMS: SocialPlatform[] = ['tiktok', 'facebook']

export default function IntegrationsPage() {
  const {
    accounts,
    loading,
    error,
    getAccount,
    handleConnect,
    handleDisconnect,
    oauthConnected,
    oauthError,
    oauthUsername,
  } = useIntegrations()

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
            <Link size={17} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">Integraciones</h1>
            <p className="text-xs text-ink-3">
              Conecta tus cuentas para publicar contenido automáticamente
            </p>
          </div>
        </div>
      </div>

      {oauthConnected && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
          <CheckCircle size={16} className="shrink-0 text-emerald-600" />
          <p className="text-sm text-emerald-700">
            <span className="font-semibold capitalize">{oauthConnected}</span> conectado exitosamente
            {oauthUsername ? ` como @${oauthUsername}` : ''}
          </p>
        </div>
      )}

      {oauthError && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
          <XCircle size={16} className="shrink-0 text-red-600" />
          <p className="text-sm text-red-700">{decodeURIComponent(oauthError)}</p>
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-[10px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          [...Array(2)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-zinc-100" />
          ))
        ) : (
          PLATFORMS.map((platform) => (
            <ConnectedAccountCard
              key={platform}
              platform={platform}
              account={getAccount(platform)}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
            />
          ))
        )}
      </div>

      <div className="mt-8 rounded-xl border border-[rgba(0,0,0,0.06)] bg-zinc-50 p-5">
        <h2 className="mb-3 text-sm font-semibold text-ink">Sobre las integraciones</h2>
        <ul className="space-y-2 text-xs text-ink-3">
          <li>
            <span className="font-medium text-ink">TikTok:</span> Publica videos verticales (9:16) y carruseles de fotos. Requiere cuenta de creador activa.
          </li>
          <li>
            <span className="font-medium text-ink">Facebook:</span> Publica en Páginas de Facebook. Necesitas ser administrador de al menos una Página.
          </li>
          <li className="text-ink-4">
            Los tokens de acceso se almacenan de forma cifrada y nunca se exponen en la interfaz.
          </li>
        </ul>
      </div>

      <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4">
        <p className="text-xs text-amber-700">
          <span className="font-semibold">Aviso:</span> Facebook Marketplace no tiene una API pública disponible para terceros.
          La integración de Facebook publica en Páginas de Facebook, que puede usarse para anunciar propiedades a tu audiencia.
        </p>
      </div>
    </div>
  )
}
