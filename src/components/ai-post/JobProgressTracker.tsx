import { Loader2, CheckCircle2, XCircle } from 'lucide-react'
import type { AiPostJobStatus } from '../../types/aiPost'

interface Props {
  status: AiPostJobStatus | null
  progress: number
  errorMessage?: string | null
}

const STEP_LABELS: Partial<Record<string, string>> = {
  waiting: 'En cola...',
  active: 'Procesando...',
  completed: 'Completado',
  failed: 'Error en el procesamiento',
}

function getStepLabel(status: AiPostJobStatus | null, progress: number): string {
  if (!status) return ''
  if (status === 'completed') return 'Post generado exitosamente'
  if (status === 'failed') return 'Error al generar el post'
  if (progress < 10) return 'Iniciando...'
  if (progress < 40) return 'Procesando video...'
  if (progress < 70) return 'Analizando contenido con IA...'
  if (progress < 90) return 'Generando copy y hashtags...'
  return 'Finalizando...'
}

export default function JobProgressTracker({ status, progress, errorMessage }: Props) {
  if (!status) return null

  const isDone = status === 'completed'
  const hasFailed = status === 'failed'
  const isActive = !isDone && !hasFailed

  return (
    <div className="rounded-2xl border border-[rgba(0,0,0,0.08)] bg-white p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isActive && <Loader2 size={15} className="animate-spin text-ink-3" />}
          {isDone && <CheckCircle2 size={15} className="text-emerald-500" />}
          {hasFailed && <XCircle size={15} className="text-red-500" />}
          <span className="text-sm font-medium text-ink">
            {getStepLabel(status, progress)}
          </span>
        </div>
        <span className="text-xs tabular-nums text-ink-3">{progress}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
        <div
          className={[
            'h-full rounded-full transition-all duration-500',
            isDone ? 'bg-emerald-500' : hasFailed ? 'bg-red-400' : 'bg-ink',
          ].join(' ')}
          style={{ width: `${progress}%` }}
        />
      </div>

      {hasFailed && errorMessage && (
        <p className="mt-3 text-xs text-red-500">{errorMessage}</p>
      )}
    </div>
  )
}
