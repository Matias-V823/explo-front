export type RecipientType = 'propietario' | 'arrendatario' | 'arrendador'

export type MilestoneCategory =
  | 'pago'
  | 'contrato'
  | 'mantención'
  | 'impuesto'
  | 'bienvenida'
  | 'personalizado'

export type CampaignStatus = 'active' | 'scheduled' | 'sent' | 'paused'

export type ScheduleType = 'one-time' | 'recurring'

export type RecurrenceFrequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export interface RecurringSchedule {
  type: 'recurring'
  frequency: RecurrenceFrequency
  dayOfMonth?: number
  month?: number
}

export interface OneTimeSchedule {
  type: 'one-time'
  date: string
}

export type ScheduleConfig = RecurringSchedule | OneTimeSchedule

export interface Campaign {
  id: string
  title: string
  subject: string
  body?: string
  recipients: RecipientType[]
  category: MilestoneCategory
  scheduleConfig: ScheduleConfig
  status: CampaignStatus
  nextSend?: string
  lastSent?: string
  sentCount: number
  createdAt: string
}

export interface CreateCampaignPayload {
  title: string
  subject: string
  body?: string
  recipients: RecipientType[]
  category: MilestoneCategory
  scheduleConfig: ScheduleConfig
}
