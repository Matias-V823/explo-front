import { Clock, Hash, Music } from 'lucide-react'
import type { TikTokContent } from '../../types/social'

interface Props {
  content: TikTokContent
}

export default function TikTokContentCard({ content }: Props) {
  return (
    <div className="space-y-4 rounded-xl border border-[rgba(0,0,0,0.08)] bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.6px] text-[#fe2c55]">TikTok</span>
        <div className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] text-ink-3">
          <Clock size={10} />
          {content.duration}s
        </div>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">Caption</p>
        <p className="text-sm text-ink">{content.caption}</p>
      </div>

      {content.musicSuggestion && (
        <div className="flex items-start gap-2 rounded-[10px] bg-zinc-50 px-3 py-2.5">
          <Music size={14} className="mt-0.5 shrink-0 text-[#fe2c55]" />
          <div>
            <p className="text-[11px] font-semibold text-ink">Música sugerida</p>
            <p className="text-sm text-ink-3">{content.musicSuggestion}</p>
          </div>
        </div>
      )}

      {content.script && (
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">Guion del video</p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-3">{content.script}</p>
        </div>
      )}

      {content.scenes.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
            Escenas ({content.scenes.length})
          </p>
          <div className="space-y-2">
            {content.scenes.map((scene, i) => (
              <div
                key={i}
                className="flex gap-3 rounded-[10px] border border-[rgba(0,0,0,0.06)] bg-zinc-50 p-3"
              >
                <span className="mt-0.5 shrink-0 rounded-md bg-ink/10 px-1.5 py-0.5 text-[11px] font-mono font-bold text-ink">
                  {scene.timestamp}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-ink">{scene.description}</p>
                  {scene.overlayText && (
                    <p className="mt-0.5 text-xs italic text-ink-3">
                      Overlay: &ldquo;{scene.overlayText}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {content.hashtags.length > 0 && (
        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
            <Hash size={10} />
            Hashtags
          </p>
          <div className="flex flex-wrap gap-1.5">
            {content.hashtags.map((tag) => (
              <span key={tag} className="rounded-full bg-[#fe2c55]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#fe2c55]">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
