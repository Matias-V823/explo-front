import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, CreditCard, FileText, Wrench, Receipt, Heart, Pencil } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type {
  CreateCampaignPayload,
  MilestoneCategory,
  RecipientType,
  RecurrenceFrequency,
  ScheduleType,
} from '../../types/communications'
import RecipientBadge from './RecipientBadge'

const CATEGORY_CONFIG: Record<MilestoneCategory, { icon: LucideIcon; label: string }> = {
  pago:          { icon: CreditCard, label: 'Pago'          },
  contrato:      { icon: FileText,   label: 'Contrato'      },
  'mantención':  { icon: Wrench,     label: 'Mantención'    },
  impuesto:      { icon: Receipt,    label: 'Impuesto'      },
  bienvenida:    { icon: Heart,      label: 'Bienvenida'    },
  personalizado: { icon: Pencil,     label: 'Personalizado' },
}

const RECIPIENT_CONFIG: Record<RecipientType, {
  label: string
  description: string
  bg: string
  border: string
}> = {
  propietario:  { label: 'Propietarios',  description: 'Dueños de propiedades',      bg: 'rgba(124,58,237,0.06)',  border: 'rgba(124,58,237,0.3)'  },
  arrendatario: { label: 'Arrendatarios', description: 'Personas que arriendan',     bg: 'rgba(5,150,105,0.06)',   border: 'rgba(5,150,105,0.3)'   },
  arrendador:   { label: 'Arrendadores',  description: 'Propietarios que arriendan', bg: 'rgba(2,132,199,0.06)',   border: 'rgba(2,132,199,0.3)'   },
}

const FREQUENCY_LABELS: Record<RecurrenceFrequency, string> = {
  weekly: 'Semanal', monthly: 'Mensual', quarterly: 'Trimestral', yearly: 'Anual',
}

const MONTHS_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const STEP_TITLES = ['¿A quién?', '¿Qué?', '¿Cuándo?']

const labelCls = 'block text-[9.5px] font-semibold text-zinc-400 tracking-[0.5px] uppercase mb-1.5'
const inputCls = 'w-full h-9 px-3 rounded-[10px] bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12.5px] text-ink placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors'

interface Props {
  onClose: () => void
  onSubmit: (payload: CreateCampaignPayload) => void
}

export default function NewCampaignModal({ onClose, onSubmit }: Props) {
  const [form, setForm] = useState({
    step: 1 as 1 | 2 | 3,
    recipients: [] as RecipientType[],
    category: 'pago' as MilestoneCategory,
    title: '',
    subject: '',
    body: '',
    scheduleType: 'one-time' as ScheduleType,
    date: '',
    frequency: 'monthly' as RecurrenceFrequency,
    dayOfMonth: 1,
    month: 1,
  })

  function upd<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function toggleRecipient(type: RecipientType) {
    setForm((prev) => ({
      ...prev,
      recipients: prev.recipients.includes(type)
        ? prev.recipients.filter((r) => r !== type)
        : [...prev.recipients, type],
    }))
  }

  function buildSummary(): string {
    const recLabels = form.recipients.map((r) => RECIPIENT_CONFIG[r].label).join(', ') || '—'
    const catLabel = CATEGORY_CONFIG[form.category].label
    if (form.scheduleType === 'one-time') {
      return form.date
        ? `Se enviará el ${form.date} a ${recLabels} · ${catLabel}`
        : `Envío único a ${recLabels} · ${catLabel}`
    }
    const freq = FREQUENCY_LABELS[form.frequency].toLowerCase()
    let when = freq
    if (form.frequency === 'monthly') when += `, día ${form.dayOfMonth}`
    if (form.frequency === 'yearly') when += `, ${MONTHS_ES[form.month - 1]}`
    return `Se enviará ${when} a ${recLabels} · ${catLabel}`
  }

  function handleSubmit() {
    const scheduleConfig =
      form.scheduleType === 'one-time'
        ? ({ type: 'one-time', date: form.date } as const)
        : ({
            type: 'recurring',
            frequency: form.frequency,
            ...(form.frequency === 'monthly' ? { dayOfMonth: form.dayOfMonth } : {}),
            ...(form.frequency === 'yearly' ? { month: form.month } : {}),
          } as const)
    onSubmit({
      title: form.title.trim(),
      subject: form.subject.trim(),
      body: form.body.trim() || undefined,
      recipients: form.recipients,
      category: form.category,
      scheduleConfig,
    })
  }

  const canNext1 = form.recipients.length > 0
  const canNext2 = form.title.trim() !== '' && form.subject.trim() !== ''
  const canSubmit = form.scheduleType === 'recurring' || form.date !== ''

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">

        {/* Header */}
        <div className="px-6 pt-5 pb-0">
          <div className="flex items-start justify-between pb-4">
            <div>
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-[0.5px]">
                Paso {form.step} de 3
              </p>
              <h2 className="text-[15px] font-bold text-ink tracking-[-0.3px] mt-0.5">
                {STEP_TITLES[form.step - 1]}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-ink transition-colors cursor-pointer"
            >
              <X size={12} strokeWidth={2.5} />
            </button>
          </div>
          <div className="h-0.5 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-ink rounded-full transition-all duration-300"
              style={{ width: `${(form.step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1 — Recipients */}
        {form.step === 1 && (
          <div className="px-6 pt-5 pb-6 flex flex-col gap-2.5">
            {(Object.entries(RECIPIENT_CONFIG) as [RecipientType, typeof RECIPIENT_CONFIG[RecipientType]][]).map(([type, cfg]) => {
              const selected = form.recipients.includes(type)
              return (
                <button
                  key={type}
                  onClick={() => toggleRecipient(type)}
                  className="w-full text-left px-4 py-3 rounded-[14px] transition-all cursor-pointer"
                  style={{
                    border: selected ? `1px solid ${cfg.border}` : '1px solid rgba(0,0,0,0.08)',
                    borderLeft: selected ? `3px solid ${cfg.border}` : '1px solid rgba(0,0,0,0.08)',
                    backgroundColor: selected ? cfg.bg : '#FAFAFA',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{cfg.label}</p>
                      <p className="text-[11px] text-ink-3 mt-0.5">{cfg.description}</p>
                    </div>
                    {selected && <RecipientBadge type={type} size="sm" />}
                  </div>
                </button>
              )
            })}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => upd('step', 2)}
                disabled={!canNext1}
                className="h-9 px-5 rounded-[10px] bg-ink text-white text-[13px] font-medium disabled:opacity-30 disabled:cursor-default cursor-pointer hover:bg-ink-2 transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Content */}
        {form.step === 2 && (
          <div className="px-6 pt-5 pb-6 flex flex-col gap-4">
            <div>
              <label className={labelCls}>Tipo de hito</label>
              <div className="flex gap-1.5 flex-wrap">
                {(Object.entries(CATEGORY_CONFIG) as [MilestoneCategory, typeof CATEGORY_CONFIG[MilestoneCategory]][]).map(([cat, cfg]) => {
                  const selected = form.category === cat
                  const Icon = cfg.icon
                  return (
                    <button
                      key={cat}
                      onClick={() => upd('category', cat)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] border text-[11px] font-semibold transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.08)',
                        backgroundColor: selected ? '#111827' : '#FAFAFA',
                        color: selected ? '#FFFFFF' : '#6B7280',
                      }}
                    >
                      <Icon size={11} strokeWidth={2} />
                      {cfg.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label className={labelCls}>Título de campaña</label>
              <input
                value={form.title}
                onChange={(e) => upd('title', e.target.value)}
                placeholder="Ej: Recordatorio mensual de arriendo"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Asunto del correo</label>
              <input
                value={form.subject}
                onChange={(e) => upd('subject', e.target.value)}
                placeholder="Ej: Tu pago vence el 1ro de cada mes"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>
                Cuerpo del mensaje{' '}
                <span className="normal-case text-zinc-300 font-normal">(opcional)</span>
              </label>
              <textarea
                value={form.body}
                onChange={(e) => upd('body', e.target.value)}
                placeholder="Contenido del correo…"
                rows={3}
                className="w-full px-3 py-2 rounded-[10px] bg-zinc-50 border border-[rgba(0,0,0,0.08)] text-[12.5px] text-ink placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:bg-white transition-colors resize-none"
              />
            </div>

            <div className="flex justify-between pt-1">
              <button
                onClick={() => upd('step', 1)}
                className="h-9 px-4 rounded-[10px] border border-zinc-200 text-[13px] font-medium text-ink-3 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Atrás
              </button>
              <button
                onClick={() => upd('step', 3)}
                disabled={!canNext2}
                className="h-9 px-5 rounded-[10px] bg-ink text-white text-[13px] font-medium disabled:opacity-30 disabled:cursor-default cursor-pointer hover:bg-ink-2 transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Schedule */}
        {form.step === 3 && (
          <div className="px-6 pt-5 pb-6 flex flex-col gap-4">
            <div>
              <label className={labelCls}>Tipo de envío</label>
              <div className="grid grid-cols-2 gap-2">
                {(['one-time', 'recurring'] as ScheduleType[]).map((type) => {
                  const selected = form.scheduleType === type
                  const label = type === 'one-time' ? 'Único envío' : 'Recurrente'
                  return (
                    <button
                      key={type}
                      onClick={() => upd('scheduleType', type)}
                      className="h-14 rounded-[12px] border text-[12.5px] font-semibold transition-all cursor-pointer"
                      style={{
                        borderColor: selected ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.08)',
                        backgroundColor: selected ? '#111827' : '#FAFAFA',
                        color: selected ? '#FFFFFF' : '#6B7280',
                      }}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {form.scheduleType === 'one-time' && (
              <div>
                <label className={labelCls}>Fecha de envío</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => upd('date', e.target.value)}
                  className={inputCls}
                />
              </div>
            )}

            {form.scheduleType === 'recurring' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className={labelCls}>Frecuencia</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(Object.entries(FREQUENCY_LABELS) as [RecurrenceFrequency, string][]).map(([freq, label]) => {
                      const selected = form.frequency === freq
                      return (
                        <button
                          key={freq}
                          onClick={() => upd('frequency', freq)}
                          className="h-8 rounded-[8px] border text-[11px] font-semibold transition-all cursor-pointer"
                          style={{
                            borderColor: selected ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.08)',
                            backgroundColor: selected ? '#111827' : '#FAFAFA',
                            color: selected ? '#FFFFFF' : '#6B7280',
                          }}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {form.frequency === 'monthly' && (
                  <div>
                    <label className={labelCls}>Día del mes</label>
                    <input
                      type="number"
                      min={1}
                      max={28}
                      value={form.dayOfMonth}
                      onChange={(e) =>
                        upd('dayOfMonth', Math.min(28, Math.max(1, Number(e.target.value))))
                      }
                      className={inputCls}
                    />
                  </div>
                )}

                {form.frequency === 'yearly' && (
                  <div>
                    <label className={labelCls}>Mes del año</label>
                    <select
                      value={form.month}
                      onChange={(e) => upd('month', Number(e.target.value))}
                      className={inputCls}
                    >
                      {MONTHS_ES.map((m, i) => (
                        <option key={i + 1} value={i + 1}>{m}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="bg-zinc-50 rounded-[14px] px-4 py-3">
              <p className="text-[11.5px] text-ink-3 leading-[1.5]">{buildSummary()}</p>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => upd('step', 2)}
                className="h-9 px-4 rounded-[10px] border border-zinc-200 text-[13px] font-medium text-ink-3 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Atrás
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="h-9 px-5 rounded-[10px] bg-ink text-white text-[13px] font-medium disabled:opacity-30 disabled:cursor-default cursor-pointer hover:bg-ink-2 transition-colors"
              >
                Crear campaña
              </button>
            </div>
          </div>
        )}

      </div>
    </div>,
    document.body
  )
}
