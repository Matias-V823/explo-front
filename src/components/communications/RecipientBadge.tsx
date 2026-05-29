import type { RecipientType } from '../../types/communications'

const CONFIG: Record<RecipientType, { label: string; className: string }> = {
  propietario:  { label: 'Propietario',  className: 'bg-[rgba(124,58,237,0.08)] text-violet-700'  },
  arrendatario: { label: 'Arrendatario', className: 'bg-[rgba(5,150,105,0.08)] text-emerald-700'  },
  arrendador:   { label: 'Arrendador',   className: 'bg-[rgba(2,132,199,0.08)] text-sky-700'      },
}

interface Props {
  type: RecipientType
  size?: 'sm' | 'md'
}

export default function RecipientBadge({ type, size = 'md' }: Props) {
  const { label, className } = CONFIG[type]
  const sizeCls = size === 'sm'
    ? 'text-[9px] px-1.5 py-0.5'
    : 'text-[10px] px-2 py-0.5'
  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${sizeCls} ${className}`}>
      {label}
    </span>
  )
}
