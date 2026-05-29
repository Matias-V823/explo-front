import { CreditCard, FileText, Wrench, Receipt, Heart, Pencil, Pause, Play, Trash2, Send } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Campaign, MilestoneCategory, ScheduleConfig } from '../../types/communications'
import RecipientBadge from './RecipientBadge'
import { formatDate } from '../../utils/formatters'

const CATEGORY_CONFIG: Record<MilestoneCategory, {
  icon: LucideIcon
  label: string
  color: string
  bg: string
}> = {
  pago:          { icon: CreditCard, label: 'Pago',          color: '#B45309', bg: 'rgba(217,119,6,0.08)'   },
  contrato:      { icon: FileText,   label: 'Contrato',      color: '#0369A1', bg: 'rgba(3,105,161,0.08)'   },
  'mantención':  { icon: Wrench,     label: 'Mantención',    color: '#C2410C', bg: 'rgba(194,65,12,0.08)'   },
  impuesto:      { icon: Receipt,    label: 'Impuesto',      color: '#B91C1C', bg: 'rgba(185,28,28,0.08)'   },
  bienvenida:    { icon: Heart,      label: 'Bienvenida',    color: '#6D28D9', bg: 'rgba(109,40,217,0.08)'  },
  personalizado: { icon: Pencil,     label: 'Personalizado', color: '#52525B', bg: 'rgba(82,82,91,0.08)'    },
}

const STATUS_CONFIG: Record<Campaign['status'], { label: string; className: string }> = {
  active:    { label: 'Activa',      className: 'bg-emerald-50 text-emerald-700' },
  scheduled: { label: 'Programada', className: 'bg-sky-50 text-sky-700'          },
  sent:      { label: 'Enviada',    className: 'bg-zinc-100 text-zinc-500'        },
  paused:    { label: 'Pausada',    className: 'bg-amber-50 text-amber-700'       },
}

function scheduleLabel(config: ScheduleConfig): string {
  if (config.type === 'one-time') {
    return `${formatDate(config.date)} · único envío`
  }
  const labels = {
    weekly: 'Semanal', monthly: 'Mensual', quarterly: 'Trimestral', yearly: 'Anual',
  }
  const freq = labels[config.frequency]
  if (config.frequency === 'monthly' && config.dayOfMonth) return `${freq}, día ${config.dayOfMonth}`
  if (config.frequency === 'yearly' && config.month) {
    const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
    return `${freq}, ${months[config.month - 1]}`
  }
  return freq
}

interface Props {
  campaign: Campaign
  onDelete: (id: string) => void
  onToggle: (id: string) => void
  onSendNow: (id: string) => void
}

export default function CampaignCard({ campaign, onDelete, onToggle, onSendNow }: Props) {
  const cat = CATEGORY_CONFIG[campaign.category]
  const status = STATUS_CONFIG[campaign.status]
  const Icon = cat.icon
  const canToggle = campaign.status === 'active' || campaign.status === 'paused'
  const canSend = campaign.status === 'active' || campaign.status === 'scheduled'

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-[rgba(0,0,0,0.05)] px-5 py-4">
      <div className="flex items-start justify-between gap-4">

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold"
              style={{ backgroundColor: cat.bg, color: cat.color }}
            >
              <Icon size={11} strokeWidth={2} />
              {cat.label}
            </span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${status.className}`}>
              {status.label}
            </span>
          </div>

          <p className="text-[15px] font-bold text-ink tracking-[-0.3px] truncate">{campaign.title}</p>
          <p className="text-[12px] text-ink-3 italic mt-0.5 truncate">{campaign.subject}</p>
          <p className="text-[11px] text-ink-3 mt-1.5">{scheduleLabel(campaign.scheduleConfig)}</p>

          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {campaign.recipients.map((r) => (
              <RecipientBadge key={r} type={r} />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="text-right">
            <p className="text-[22px] font-extrabold text-ink tracking-[-1px] leading-none">
              {campaign.sentCount}
            </p>
            <p className="text-[10px] text-ink-3 uppercase tracking-[0.5px] mt-0.5">enviados</p>
          </div>

          {campaign.nextSend && (
            <p className="text-[11px] text-ink-3">{formatDate(campaign.nextSend)}</p>
          )}
          {!campaign.nextSend && campaign.lastSent && (
            <p className="text-[11px] text-ink-3">{formatDate(campaign.lastSent)}</p>
          )}

          <div className="flex items-center gap-1">
            {canSend && (
              <button
                onClick={() => onSendNow(campaign.id)}
                title="Enviar ahora"
                className="w-8 h-8 flex items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.07)] text-ink-3 hover:text-emerald-600 hover:border-emerald-200 transition-colors cursor-pointer"
              >
                <Send size={13} strokeWidth={2} />
              </button>
            )}
            {canToggle && (
              <button
                onClick={() => onToggle(campaign.id)}
                title={campaign.status === 'active' ? 'Pausar' : 'Reactivar'}
                className="w-8 h-8 flex items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.07)] text-ink-3 hover:text-ink hover:border-[rgba(0,0,0,0.15)] transition-colors cursor-pointer"
              >
                {campaign.status === 'active'
                  ? <Pause size={13} strokeWidth={2} />
                  : <Play size={13} strokeWidth={2} />
                }
              </button>
            )}
            <button
              onClick={() => onDelete(campaign.id)}
              title="Eliminar"
              className="w-8 h-8 flex items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.07)] text-ink-3 hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
            >
              <Trash2 size={13} strokeWidth={2} />
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
