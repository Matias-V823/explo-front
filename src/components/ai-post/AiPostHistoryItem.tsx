import { Trash2, Film, Image } from 'lucide-react'
import type { AiPost } from '../../types/aiPost'

interface Props {
  post: AiPost
  onDelete: (postId: string) => void
}

export default function AiPostHistoryItem({ post, onDelete }: Props) {
  const mediaCount = post.mediaUrls.length
  const previewImage = post.mediaUrls.find((url) =>
    ['.jpg', '.jpeg', '.png', '.webp'].some((ext) => url.toLowerCase().endsWith(ext)),
  )

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[rgba(0,0,0,0.08)] bg-white p-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100">
        {previewImage ? (
          <img src={previewImage} alt="" className="h-full w-full object-cover" />
        ) : post.hasVideo ? (
          <Film size={22} className="text-ink-3" />
        ) : (
          <Image size={22} className="text-ink-3" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {post.title ?? 'Sin título'}
        </p>
        {post.description && (
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-3">{post.description}</p>
        )}
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-[10px] text-ink-4">
            {new Date(post.createdAt).toLocaleDateString('es-CL', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
          <span className="text-[10px] text-ink-4">·</span>
          <span className="text-[10px] text-ink-4">
            {mediaCount} {mediaCount === 1 ? 'archivo' : 'archivos'}
          </span>
          {post.hasVideo && (
            <>
              <span className="text-[10px] text-ink-4">·</span>
              <span className="flex items-center gap-0.5 text-[10px] text-ink-4">
                <Film size={9} /> Video
              </span>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDelete(post.id)}
        className="shrink-0 rounded-lg p-1.5 text-ink-4 hover:bg-red-50 hover:text-red-500"
        title="Eliminar"
      >
        <Trash2 size={15} />
      </button>
    </div>
  )
}
