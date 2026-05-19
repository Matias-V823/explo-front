import { useState } from 'react'
import { AlertCircle, Send, X } from 'lucide-react'
import PlatformSelector from './PlatformSelector'
import PublicationStatusBadge from './PublicationStatusBadge'
import type { AiPost } from '../../types/aiPost'
import type { PublicationLog, SocialPlatform } from '../../types/social'
import { useSocialStore } from '../../store/socialStore'

interface Props {
  post: AiPost
  onClose: () => void
}

const PLATFORMS: SocialPlatform[] = ['tiktok', 'facebook']

export default function PublishModal({ post, onClose }: Props) {
  const { isConnected, openOAuth, publish, isPublishing, publishError } = useSocialStore()
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([])
  const [logs, setLogs] = useState<PublicationLog[]>([])
  const [done, setDone] = useState(false)

  const connectedPlatforms = PLATFORMS.filter(isConnected)
  const unconnectedSelected = selectedPlatforms.filter((p) => !isConnected(p))

  async function handlePublish() {
    if (selectedPlatforms.length === 0) return
    const result = await publish(post.id, selectedPlatforms)
    setLogs(result)
    setDone(true)
  }

  function handleConnectPlatform(platform: SocialPlatform) {
    openOAuth(platform).catch(() => {})
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[rgba(0,0,0,0.08)] px-6 py-4">
          <div>
            <h2 className="font-semibold text-ink">Publicar contenido</h2>
            <p className="text-xs text-ink-3">Selecciona las plataformas donde publicar</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-3 hover:bg-zinc-100 hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {!done ? (
            <>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                  Plataformas
                </p>
                <PlatformSelector
                  selected={selectedPlatforms}
                  onChange={setSelectedPlatforms}
                  connectedPlatforms={connectedPlatforms}
                  disabled={isPublishing}
                />
              </div>

              {unconnectedSelected.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-[10px] border border-amber-100 bg-amber-50 p-3.5">
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">Cuentas no conectadas</p>
                    <p className="mt-0.5 text-xs text-amber-700">
                      Debes conectar{' '}
                      {unconnectedSelected.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}{' '}
                      antes de publicar.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {unconnectedSelected.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handleConnectPlatform(p)}
                          className="rounded-[8px] bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200"
                        >
                          Conectar {p.charAt(0).toUpperCase() + p.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {publishError && (
                <p className="rounded-[10px] bg-red-50 px-4 py-2.5 text-sm text-red-600">
                  {publishError}
                </p>
              )}

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-[10px] border border-[rgba(0,0,0,0.1)] px-5 text-sm font-semibold text-ink-3 hover:bg-zinc-50 hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={
                    selectedPlatforms.length === 0 ||
                    isPublishing ||
                    unconnectedSelected.length > 0
                  }
                  className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-2 active:bg-ink disabled:opacity-40"
                >
                  <Send size={14} />
                  {isPublishing ? 'Publicando...' : 'Publicar'}
                </button>
              </div>
            </>
          ) : (
            <>
              <PublicationStatusBadge logs={logs} />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-2"
                >
                  Cerrar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
