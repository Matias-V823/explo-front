import { Play } from 'lucide-react'
import { useState } from 'react'

interface Props {
  url: string
}

export default function VideoThumbnail({ url }: Props) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="overflow-hidden rounded-2xl bg-zinc-950">
      {!playing ? (
        <div
          className="group relative flex aspect-[9/16] max-h-[480px] w-full cursor-pointer items-center justify-center"
          onClick={() => setPlaying(true)}
        >
          <video
            src={url}
            className="h-full w-full object-contain opacity-60"
            muted
            preload="metadata"
          />
          <div className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110">
            <Play size={22} className="ml-1 text-ink" />
          </div>
          <div className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
            Video editado
          </div>
        </div>
      ) : (
        <video
          src={url}
          className="aspect-[9/16] max-h-[480px] w-full object-contain"
          controls
          autoPlay
        />
      )}
    </div>
  )
}
