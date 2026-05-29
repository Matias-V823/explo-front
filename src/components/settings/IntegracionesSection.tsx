import { useEffect, useState } from 'react'
import { Loader2, Unlink } from 'lucide-react'
import { fetchPortalConnections, disconnectPortal } from '../../api/portals'
import type { PortalConnection, PortalDefinition } from '../../types/portals'
import { PORTAL_DEFINITIONS } from '../../types/portals'
import ConnectPortalModal from './ConnectPortalModal'

function ConnectionBadge({ status }: { status: PortalConnection['status'] }) {
  if (status === 'connected') {
    return <span className="text-[10.5px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Conectado</span>
  }
  if (status === 'connecting') {
    return <span className="text-[10.5px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Conectando…</span>
  }
  return <span className="text-[10.5px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">No conectado</span>
}

function PortalCard({
  portal,
  connection,
  onConnect,
  onDisconnect,
}: {
  portal: PortalDefinition
  connection: PortalConnection | undefined
  onConnect: () => void
  onDisconnect: () => void
}) {
  const [disconnecting, setDisconnecting] = useState(false)
  const isConnected = connection?.status === 'connected'

  async function handleDisconnect() {
    setDisconnecting(true)
    await onDisconnect()
    setDisconnecting(false)
  }

  return (
    <div className="flex items-center gap-4 py-4 border-b border-zinc-100 last:border-0">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold shrink-0"
        style={{
          backgroundColor: portal.color,
          color: portal.id === 'mercadolibre' ? '#111827' : 'white',
        }}
      >
        {portal.initials}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-ink">{portal.name}</p>
        {isConnected && connection?.accountEmail ? (
          <p className="text-[11.5px] text-ink-3 truncate">{connection.accountEmail}</p>
        ) : (
          <p className="text-[11.5px] text-zinc-400">
            {portal.authType === 'oauth' ? 'Autorización OAuth' : 'Acceso con credenciales'}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <ConnectionBadge status={connection?.status ?? 'disconnected'} />
        {isConnected ? (
          <button
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-zinc-200 text-[11.5px] font-medium text-zinc-500 hover:border-red-200 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            {disconnecting
              ? <Loader2 size={11} strokeWidth={2} className="animate-spin" />
              : <Unlink size={11} strokeWidth={1.8} />
            }
            Desconectar
          </button>
        ) : (
          <button
            onClick={onConnect}
            className="h-7 px-2.5 rounded-lg bg-ink text-white text-[11.5px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer"
          >
            Conectar
          </button>
        )}
      </div>
    </div>
  )
}

export default function IntegracionesSection() {
  const [connections, setConnections] = useState<PortalConnection[]>([])
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState<PortalDefinition | null>(null)

  useEffect(() => {
    fetchPortalConnections()
      .then(setConnections)
      .finally(() => setLoading(false))
  }, [])

  async function handleDisconnect(portalId: PortalDefinition['id']) {
    await disconnectPortal(portalId)
    setConnections(prev =>
      prev.map(c => c.portalId === portalId
        ? { ...c, status: 'disconnected', accountEmail: null, connectedAt: null }
        : c
      )
    )
  }

  function handleConnected(connection?: PortalConnection) {
    if (connection) {
      setConnections(prev => prev.map(c => c.portalId === connection.portalId ? connection : c))
    }
    setConnecting(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[15px] font-semibold text-ink tracking-[-0.2px]">Integraciones</h2>
        <p className="text-[13px] text-ink-3 mt-0.5">
          Conecta tus cuentas en portales inmobiliarios para publicar propiedades directamente desde Explo.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 size={20} strokeWidth={1.5} className="text-zinc-300 animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm px-5">
          {PORTAL_DEFINITIONS.map(portal => (
            <PortalCard
              key={portal.id}
              portal={portal}
              connection={connections.find(c => c.portalId === portal.id)}
              onConnect={() => setConnecting(portal)}
              onDisconnect={() => handleDisconnect(portal.id)}
            />
          ))}
        </div>
      )}

      <p className="text-[11.5px] text-zinc-400 leading-[1.6]">
        Las credenciales se almacenan de forma segura y se usan únicamente para gestionar publicaciones en los portales seleccionados. Puedes desconectar una cuenta en cualquier momento.
      </p>

      {connecting && (
        <ConnectPortalModal
          portal={connecting}
          onClose={handleConnected}
        />
      )}
    </div>
  )
}
