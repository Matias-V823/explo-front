import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Loader2, ChevronRight, ExternalLink } from 'lucide-react'
import { fetchPortalConnections, publishToPortals } from '../../api/portals'
import type { PortalId, PortalConnection } from '../../types/portals'
import { PORTAL_DEFINITIONS } from '../../types/portals'
import type { ListingProperty } from '../../types/properties'

interface ListingDraft {
  title: string
  description: string
  price: string
  imageUrls: string[]
}

interface Props {
  open: boolean
  propertyId: number
  property: ListingProperty
  initialPortalIds?: PortalId[]
  onClose: () => void
  onPublished?: () => void
}

function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  const steps = ['Portales', 'Detalles', 'Confirmar']
  return (
    <div className="flex items-center gap-1">
      {steps.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3
        const active = n === current
        const done = n < current
        return (
          <div key={n} className="flex items-center gap-1">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              active ? 'bg-ink text-white' : done ? 'bg-zinc-100 text-ink-3' : 'bg-zinc-100 text-zinc-400'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                active ? 'bg-white/20' : done ? 'bg-zinc-300' : 'bg-zinc-300'
              }`}>{n}</span>
              {label}
            </div>
            {i < 2 && <ChevronRight size={10} strokeWidth={2} className="text-zinc-300 shrink-0" />}
          </div>
        )
      })}
    </div>
  )
}

export default function PublishToPortalModal({ open, propertyId, property, initialPortalIds, onClose, onPublished }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [connections, setConnections] = useState<PortalConnection[]>([])
  const [loadingConnections, setLoadingConnections] = useState(true)
  const [selected, setSelected] = useState<PortalId[]>([])
  const [drafts, setDrafts] = useState<Partial<Record<PortalId, ListingDraft>>>({})
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setStep(1)
    setError(null)
    setPublishing(false)
    setLoadingConnections(true)
    fetchPortalConnections()
      .then(conns => {
        setConnections(conns)
        const connected = conns.filter(c => c.status === 'connected').map(c => c.portalId)
        const preSelected = initialPortalIds
          ? initialPortalIds.filter(id => connected.includes(id))
          : []
        setSelected(preSelected)
        const init: Partial<Record<PortalId, ListingDraft>> = {}
        connected.forEach(id => {
          init[id] = {
            title: property.name,
            description: property.description,
            price: String(property.valueUF),
            imageUrls: [...property.images],
          }
        })
        setDrafts(init)
      })
      .finally(() => setLoadingConnections(false))
  }, [open])

  if (!open) return null

  const connectedPortals = PORTAL_DEFINITIONS.filter(p =>
    connections.find(c => c.portalId === p.id && c.status === 'connected')
  )

  function togglePortal(id: PortalId) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function updateDraft(portalId: PortalId, field: keyof ListingDraft, value: string | string[]) {
    setDrafts(prev => ({
      ...prev,
      [portalId]: { ...prev[portalId]!, [field]: value },
    }))
  }

  function toggleImage(portalId: PortalId, url: string) {
    const current = drafts[portalId]?.imageUrls ?? []
    const next = current.includes(url) ? current.filter(u => u !== url) : [...current, url]
    updateDraft(portalId, 'imageUrls', next)
  }

  async function handlePublish() {
    setPublishing(true)
    setError(null)
    try {
      await publishToPortals({
        portalIds: selected,
        propertyId,
        listings: Object.fromEntries(
          selected.map(id => [id, {
            title: drafts[id]?.title ?? property.name,
            description: drafts[id]?.description ?? property.description,
            price: Number(drafts[id]?.price ?? property.valueUF),
            imageUrls: drafts[id]?.imageUrls ?? [],
          }])
        ) as Parameters<typeof publishToPortals>[0]['listings'],
      })
      onPublished?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setPublishing(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100 shrink-0">
          <div>
            <h2 className="text-[15px] font-bold text-ink tracking-[-0.3px]">Publicar en portales</h2>
            <p className="text-[11.5px] text-ink-3 mt-0.5 truncate max-w-72">{property.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-ink transition-colors cursor-pointer ml-3 shrink-0"
          >
            <X size={14} strokeWidth={2} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-6 py-3 border-b border-zinc-100 shrink-0">
          <StepIndicator current={step} />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-200 [&::-webkit-scrollbar-thumb]:rounded-full">
          {loadingConnections ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 size={20} strokeWidth={1.5} className="text-zinc-300 animate-spin" />
            </div>
          ) : step === 1 ? (
            <div className="flex flex-col gap-1">
              <p className="text-[12.5px] text-ink-3 mb-3">Selecciona los portales donde deseas publicar esta propiedad.</p>
              {connectedPortals.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-[13px] font-medium text-ink-3">No hay portales conectados</p>
                  <p className="text-[11.5px] text-zinc-400 mt-1">Conecta una cuenta en Configuración → Integraciones.</p>
                </div>
              ) : (
                connectedPortals.map(portal => (
                  <button
                    key={portal.id}
                    onClick={() => togglePortal(portal.id)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-colors cursor-pointer text-left ${
                      selected.includes(portal.id)
                        ? 'border-ink/20 bg-ink/[0.03]'
                        : 'border-zinc-100 hover:border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{ backgroundColor: portal.color, color: portal.id === 'mercadolibre' ? '#111827' : 'white' }}
                    >
                      {portal.initials}
                    </div>
                    <span className="flex-1 text-[13px] font-medium text-ink">{portal.name}</span>
                    <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                      selected.includes(portal.id)
                        ? 'bg-ink border-ink'
                        : 'border-zinc-300'
                    }`}>
                      {selected.includes(portal.id) && (
                        <svg viewBox="0 0 10 8" className="w-2.5 h-2 fill-white">
                          <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : step === 2 ? (
            <div className="flex flex-col gap-6">
              {selected.map(portalId => {
                const portal = PORTAL_DEFINITIONS.find(p => p.id === portalId)!
                const draft = drafts[portalId]!
                return (
                  <div key={portalId}>
                    <div className="flex items-center gap-2.5 mb-4">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[9px] font-bold shrink-0"
                        style={{ backgroundColor: portal.color, color: portal.id === 'mercadolibre' ? '#111827' : 'white' }}
                      >
                        {portal.initials}
                      </div>
                      <p className="text-[13px] font-semibold text-ink">{portal.name}</p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div>
                        <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1 block">Título del aviso</label>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={e => updateDraft(portalId, 'title', e.target.value)}
                          className="w-full h-8 px-3 rounded-lg bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12px] text-ink focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1 block">Descripción</label>
                        <textarea
                          value={draft.description}
                          onChange={e => updateDraft(portalId, 'description', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 rounded-lg bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12px] text-ink focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors resize-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1 block">Precio (UF)</label>
                        <input
                          type="number"
                          value={draft.price}
                          onChange={e => updateDraft(portalId, 'price', e.target.value)}
                          className="w-full h-8 px-3 rounded-lg bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12px] text-ink focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors"
                        />
                      </div>
                      {property.images.length > 0 && (
                        <div>
                          <label className="text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-2 block">
                            Fotos ({draft.imageUrls.length}/{property.images.length} seleccionadas)
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {property.images.map((url, i) => {
                              const checked = draft.imageUrls.includes(url)
                              return (
                                <button
                                  key={i}
                                  onClick={() => toggleImage(portalId, url)}
                                  className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                                    checked ? 'border-ink' : 'border-transparent opacity-50'
                                  }`}
                                >
                                  <img src={url} alt="" className="w-full h-full object-cover" />
                                  {checked && (
                                    <div className="absolute inset-0 bg-ink/20 flex items-center justify-center">
                                      <svg viewBox="0 0 10 8" className="w-4 h-3 fill-white drop-shadow">
                                        <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                                      </svg>
                                    </div>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                    {selected.indexOf(portalId) < selected.length - 1 && (
                      <div className="border-t border-zinc-100 mt-5" />
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-[12.5px] text-ink-3 mb-1">Se publicará la propiedad en los siguientes portales:</p>
              {selected.map(portalId => {
                const portal = PORTAL_DEFINITIONS.find(p => p.id === portalId)!
                const draft = drafts[portalId]!
                return (
                  <div key={portalId} className="flex items-start gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5"
                      style={{ backgroundColor: portal.color, color: portal.id === 'mercadolibre' ? '#111827' : 'white' }}
                    >
                      {portal.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-semibold text-ink">{portal.name}</p>
                      <p className="text-[11.5px] text-ink-3 truncate">{draft.title}</p>
                      <p className="text-[11px] text-zinc-400">{draft.price} UF · {draft.imageUrls.length} foto{draft.imageUrls.length !== 1 ? 's' : ''}</p>
                    </div>
                    <ExternalLink size={13} strokeWidth={1.5} className="text-zinc-300 mt-0.5 shrink-0" />
                  </div>
                )
              })}
              {error && (
                <p className="text-[11.5px] text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!loadingConnections && (
          <div className="flex items-center justify-between px-6 pb-5 pt-3 border-t border-zinc-100 shrink-0">
            <button
              onClick={step === 1 ? onClose : () => setStep(s => (s - 1) as 1 | 2 | 3)}
              disabled={publishing}
              className="h-9 px-4 rounded-xl border border-zinc-200 text-[12.5px] font-medium text-zinc-500 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              {step === 1 ? 'Cancelar' : '← Anterior'}
            </button>
            {step < 3 ? (
              <button
                onClick={() => setStep(s => (s + 1) as 2 | 3)}
                disabled={selected.length === 0}
                className="h-9 px-4 rounded-xl bg-ink text-white text-[12.5px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer disabled:opacity-50"
              >
                Siguiente →
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={publishing}
                className="h-9 px-5 rounded-xl bg-ink text-white text-[12.5px] font-semibold hover:bg-ink/85 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {publishing && <Loader2 size={13} strokeWidth={2} className="animate-spin" />}
                {publishing ? 'Publicando…' : `Publicar en ${selected.length} portal${selected.length !== 1 ? 'es' : ''}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
