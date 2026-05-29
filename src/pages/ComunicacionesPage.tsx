import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useCommunicationsStore } from '../store/communicationsStore'
import CampaignCard from '../components/communications/CampaignCard'
import NewCampaignModal from '../components/communications/NewCampaignModal'
import { formatDate } from '../utils/formatters'
import type { CreateCampaignPayload } from '../types/communications'

type Tab = 'programadas' | 'historial'

export default function ComunicacionesPage() {
  const { campaigns, loading, loadCampaigns, addCampaign, removeCampaign, toggleCampaign, sendCampaignNow } =
    useCommunicationsStore()
  const [activeTab, setActiveTab] = useState<Tab>('programadas')
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    loadCampaigns()
  }, [])

  const activeCount = campaigns.filter((c) => c.status === 'active').length
  const totalSent = campaigns.reduce((sum, c) => sum + c.sentCount, 0)
  const nextSendDate = campaigns
    .filter((c) => c.nextSend)
    .map((c) => c.nextSend!)
    .sort()[0] ?? null

  const filtered =
    activeTab === 'programadas'
      ? campaigns.filter((c) => c.status !== 'sent')
      : campaigns.filter((c) => c.status === 'sent')

  async function handleSubmit(payload: CreateCampaignPayload) {
    await addCampaign(payload)
    setShowModal(false)
  }

  const subtitle =
    activeCount > 0
      ? `${activeCount} programa${activeCount !== 1 ? 's' : ''} activo${activeCount !== 1 ? 's' : ''}${nextSendDate ? ` · próximo envío ${formatDate(nextSendDate)}` : ''}`
      : 'Sin programas activos'

  return (
    <div className="px-4 md:px-8 xl:px-10 pt-5 md:pt-7 pb-10 max-w-screen-xl mx-auto w-full">

      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between mb-5 md:mb-7">
        <div>
          <h1 className="text-[24px] md:text-[30px] font-extrabold text-ink tracking-[-1px]">
            Comunicaciones
          </h1>
          <p className="text-[13px] text-ink-3 mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-[10px] bg-ink text-white text-[13px] font-medium hover:bg-ink-2 active:bg-ink transition-colors cursor-pointer shrink-0"
        >
          <Plus size={13} strokeWidth={2.5} />
          Nueva campaña
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 md:gap-3 mb-5 md:mb-6">
        <div className="bg-zinc-50/80 rounded-2xl md:rounded-[20px] shadow-sm border border-[rgba(0,0,0,0.05)] px-4 py-3 md:px-5 md:py-4">
          <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-[0.5px]">
            Programas activos
          </p>
          <p className="text-[26px] font-extrabold text-ink tracking-[-1px] mt-1 leading-none">
            {activeCount}
          </p>
        </div>
        <div className="bg-zinc-50/80 rounded-2xl md:rounded-[20px] shadow-sm border border-[rgba(0,0,0,0.05)] px-4 py-3 md:px-5 md:py-4">
          <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-[0.5px]">
            Próximo envío
          </p>
          <p className="text-[26px] font-extrabold text-ink tracking-[-1px] mt-1 leading-none">
            {nextSendDate ? formatDate(nextSendDate) : '—'}
          </p>
        </div>
        <div className="bg-zinc-50/80 rounded-2xl md:rounded-[20px] shadow-sm border border-[rgba(0,0,0,0.05)] px-4 py-3 md:px-5 md:py-4">
          <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-[0.5px]">
            Enviados totales
          </p>
          <p className="text-[26px] font-extrabold text-ink tracking-[-1px] mt-1 leading-none">
            {totalSent}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-zinc-50/80 rounded-full px-1.5 py-1 w-fit">
        {(['programadas', 'historial'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-full text-[13.5px] transition-all duration-150 cursor-pointer capitalize ${
              activeTab === tab
                ? 'font-medium text-white bg-ink'
                : 'font-normal text-ink-2 hover:bg-[rgba(0,0,0,0.05)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Campaign list */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-[rgba(0,0,0,0.05)] h-[120px] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-zinc-50/80 rounded-[20px] p-12 text-center border border-[rgba(0,0,0,0.05)]">
          <p className="text-[13px] text-ink-3">
            {activeTab === 'programadas'
              ? 'No hay campañas programadas. Crea una con el botón de arriba.'
              : 'No hay campañas enviadas aún.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onDelete={(id) => removeCampaign(id)}
              onToggle={(id) => toggleCampaign(id)}
              onSendNow={(id) => sendCampaignNow(id)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <NewCampaignModal
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}
