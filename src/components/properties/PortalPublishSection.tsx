import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, ExternalLink, RefreshCw } from 'lucide-react'
import { fetchPortalConnections, fetchPropertyPublications, syncPublication } from '../../api/portals'
import type { PortalConnection, PortalPublication, PortalId } from '../../types/portals'
import { PORTAL_DEFINITIONS } from '../../types/portals'
import type { ListingProperty } from '../../types/properties'
import PublishToPortalModal from './PublishToPortalModal'

function PublicationBadge({ status }: { status: PortalPublication['status'] }) {
  const map: Record<PortalPublication['status'], string> = {
    'no-publicado': 'text-zinc-500 bg-zinc-100',
    'publicado': 'text-emerald-600 bg-emerald-50',
    'pendiente': 'text-amber-600 bg-amber-50',
    'error': 'text-red-500 bg-red-50',
  }
  const labels: Record<PortalPublication['status'], string> = {
    'no-publicado': 'No publicado',
    'publicado': 'Publicado',
    'pendiente': 'Pendiente',
    'error': 'Error',
  }
  return (
    <span className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${map[status]}`}>
      {labels[status]}
    </span>
  )
}

interface Props {
  propertyId: number
  property: ListingProperty
}

export default function PortalPublishSection({ propertyId, property }: Props) {
  const navigate = useNavigate()
  const [connections, setConnections] = useState<PortalConnection[]>([])
  const [publications, setPublications] = useState<PortalPublication[]>([])
  const [loading, setLoading] = useState(true)
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalPreselect, setModalPreselect] = useState<PortalId[]>([])

  useEffect(() => {
    Promise.all([
      fetchPortalConnections(),
      fetchPropertyPublications(propertyId),
    ]).then(([conns, pubs]) => {
      setConnections(conns)
      setPublications(pubs)
    }).finally(() => setLoading(false))
  }, [propertyId])

  function openPublish(preselect: PortalId[]) {
    setModalPreselect(preselect)
    setModalOpen(true)
  }

  async function handleSync(publication: PortalPublication) {
    setSyncingId(publication.id)
    try {
      const updated = await syncPublication(publication.id)
      setPublications(prev => prev.map(p => p.id === updated.id ? updated : p))
    } finally {
      setSyncingId(null)
    }
  }

  function handlePublished() {
    setLoading(true)
    fetchPropertyPublications(propertyId)
      .then(setPublications)
      .finally(() => setLoading(false))
  }

  const connectedPortalIds = connections
    .filter(c => c.status === 'connected')
    .map(c => c.portalId)

  const unpublishedConnected = connectedPortalIds.filter(id =>
    !publications.find(p => p.portalId === id && p.status !== 'error')
  )

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-bold text-ink tracking-[-0.3px]">Publicaciones en portales</h2>
          {!loading && unpublishedConnected.length > 0 && (
            <button
              onClick={() => openPublish(unpublishedConnected)}
              className="flex items-center gap-1.5 h-7 px-3 rounded-lg bg-ink text-white text-[11px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer"
            >
              Publicar en todos
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 size={18} strokeWidth={1.5} className="text-zinc-300 animate-spin" />
          </div>
        ) : (
          <div>
            {PORTAL_DEFINITIONS.map(portal => {
              const connection = connections.find(c => c.portalId === portal.id)
              const publication = publications.find(p => p.portalId === portal.id)
              const isConnected = connection?.status === 'connected'

              return (
                <div
                  key={portal.id}
                  className="flex items-center gap-3 py-3 border-b border-zinc-100 last:border-0"
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[9px] font-bold shrink-0"
                    style={{ backgroundColor: portal.color, color: portal.id === 'mercadolibre' ? '#111827' : 'white' }}
                  >
                    {portal.initials}
                  </div>

                  <span className="flex-1 text-[13px] font-medium text-ink min-w-0 truncate">{portal.name}</span>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isConnected ? (
                      <>
                        <span className="text-[10.5px] font-medium text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">No conectado</span>
                        <button
                          onClick={() => navigate('/configuracion?section=integraciones')}
                          className="h-6 px-2.5 rounded-lg border border-zinc-200 text-[11px] font-medium text-zinc-500 hover:bg-zinc-50 hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Conectar cuenta
                        </button>
                      </>
                    ) : !publication ? (
                      <>
                        <span className="text-[10.5px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">No publicado</span>
                        <button
                          onClick={() => openPublish([portal.id])}
                          className="h-6 px-2.5 rounded-lg bg-ink text-white text-[11px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer"
                        >
                          Publicar
                        </button>
                      </>
                    ) : publication.status === 'pendiente' ? (
                      <>
                        <PublicationBadge status="pendiente" />
                        <span className="text-[11px] text-zinc-400">Publicando…</span>
                      </>
                    ) : publication.status === 'publicado' ? (
                      <>
                        <PublicationBadge status="publicado" />
                        {publication.externalUrl && (
                          <a
                            href={publication.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-6 h-6 flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-400 hover:text-ink hover:border-zinc-300 transition-colors"
                          >
                            <ExternalLink size={11} strokeWidth={1.8} />
                          </a>
                        )}
                        <button
                          onClick={() => handleSync(publication)}
                          disabled={syncingId === publication.id}
                          className="h-6 px-2.5 rounded-lg border border-zinc-200 text-[11px] font-medium text-zinc-500 hover:bg-zinc-50 hover:text-ink transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
                        >
                          {syncingId === publication.id
                            ? <Loader2 size={10} strokeWidth={2} className="animate-spin" />
                            : <RefreshCw size={10} strokeWidth={2} />
                          }
                          Actualizar
                        </button>
                      </>
                    ) : (
                      <>
                        <PublicationBadge status="error" />
                        <button
                          onClick={() => openPublish([portal.id])}
                          className="h-6 px-2.5 rounded-lg bg-ink text-white text-[11px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer"
                        >
                          Reintentar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <PublishToPortalModal
        open={modalOpen}
        propertyId={propertyId}
        property={property}
        initialPortalIds={modalPreselect}
        onClose={() => setModalOpen(false)}
        onPublished={handlePublished}
      />
    </>
  )
}
