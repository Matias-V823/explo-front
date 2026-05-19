import { Hash, Tag } from 'lucide-react'
import type { FacebookContent } from '../../types/social'

interface Props {
  content: FacebookContent
}

export default function FacebookContentCard({ content }: Props) {
  return (
    <div className="space-y-4 rounded-xl border border-[rgba(0,0,0,0.08)] bg-white p-5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.6px] text-[#1877f2]">Facebook</span>

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">Título</p>
        <p className="text-sm font-medium text-ink">{content.title}</p>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">Descripción</p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-3">{content.description}</p>
      </div>

      {(content.price || content.category) && (
        <div className="flex flex-wrap gap-3">
          {content.price && (
            <div className="flex items-center gap-1.5 rounded-[10px] bg-emerald-50 px-3 py-2">
              <span className="text-[11px] font-semibold text-emerald-700">Precio sugerido</span>
              <span className="text-sm font-bold text-emerald-700">{content.price}</span>
            </div>
          )}
          {content.category && (
            <div className="flex items-center gap-1.5 rounded-[10px] bg-[#1877f2]/10 px-3 py-2">
              <Tag size={12} className="text-[#1877f2]" />
              <span className="text-sm font-medium text-[#1877f2]">{content.category}</span>
            </div>
          )}
        </div>
      )}

      {content.callToAction && (
        <div className="rounded-[10px] border border-[rgba(0,0,0,0.08)] bg-zinc-50 px-3 py-2.5">
          <p className="text-[11px] font-semibold text-ink-3">CTA</p>
          <p className="text-sm text-ink">{content.callToAction}</p>
        </div>
      )}

      {content.tags.length > 0 && (
        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
            <Hash size={10} />
            Etiquetas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {content.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-[#1877f2]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1877f2]">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
