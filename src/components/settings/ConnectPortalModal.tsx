import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Loader2, Globe, ExternalLink } from 'lucide-react'
import { connectPortal } from '../../api/portals'
import type { PortalDefinition, PortalConnection } from '../../types/portals'

interface Props {
  portal: PortalDefinition
  onClose: (connection?: PortalConnection) => void
}

export default function ConnectPortalModal({ portal, onClose }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConnect() {
    setLoading(true)
    setError(null)
    try {
      const res = await connectPortal({
        portalId: portal.id,
        username: portal.authType === 'credentials' ? username : undefined,
        password: portal.authType === 'credentials' ? password : undefined,
      })
      if (res.type === 'redirect' && res.redirectUrl) {
        window.location.href = res.redirectUrl
        return
      }
      onClose(res.connection)
    } catch (err) {
      setError((err as Error).message)
      setLoading(false)
    }
  }

  const canSubmit = portal.authType === 'oauth' || (username.trim().length > 0 && password.length > 0)

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={() => onClose()} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        <div className="px-6 pt-6 pb-2">
          <button
            onClick={() => onClose()}
            className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-ink transition-colors cursor-pointer"
          >
            <X size={14} strokeWidth={2} />
          </button>

          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-[11px] font-bold"
            style={{
              backgroundColor: portal.color,
              color: portal.id === 'mercadolibre' ? '#111827' : 'white',
            }}
          >
            {portal.initials}
          </div>

          <h2 className="text-[15px] font-bold text-ink tracking-[-0.3px] mb-1">
            Conectar {portal.name}
          </h2>
        </div>

        {portal.authType === 'oauth' ? (
          <div className="px-6 pb-6">
            <p className="text-[12.5px] text-zinc-500 leading-[1.55] mb-5">
              Serás redirigido a {portal.name} para autorizar el acceso a tu cuenta. Este proceso es seguro y puedes revocar el acceso en cualquier momento.
            </p>
            {error && (
              <p className="mb-4 text-[11.5px] text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
            <button
              onClick={handleConnect}
              disabled={loading}
              className="w-full h-9 rounded-xl bg-ink text-white text-[12.5px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading
                ? <><Loader2 size={13} strokeWidth={2} className="animate-spin" />Conectando…</>
                : <><ExternalLink size={13} strokeWidth={2} />Autorizar en {portal.name}</>
              }
            </button>
          </div>
        ) : (
          <div className="px-6 pb-6 flex flex-col gap-4">
            <p className="text-[12.5px] text-zinc-500 leading-[1.55]">
              Ingresa las credenciales de tu cuenta en {portal.name}.
            </p>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1 block">
                  Usuario o correo
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="usuario@ejemplo.cl"
                  className="w-full h-8 px-3 rounded-lg bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12px] text-ink placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1 block">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-8 px-3 rounded-lg bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12px] text-ink placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
                />
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Globe size={11} strokeWidth={1.8} className="shrink-0" />
              Tus credenciales se usan solo para publicar propiedades en {portal.name}.
            </p>
            {error && (
              <p className="text-[11.5px] text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => onClose()}
                disabled={loading}
                className="flex-1 h-9 rounded-xl border border-zinc-200 text-[12.5px] font-medium text-zinc-500 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleConnect}
                disabled={loading || !canSubmit}
                className="flex-1 h-9 rounded-xl bg-ink text-white text-[12.5px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 size={13} strokeWidth={2} className="animate-spin" />}
                {loading ? 'Conectando…' : 'Conectar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
