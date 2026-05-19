import { X, Film, Image } from 'lucide-react'

interface Props {
  files: File[]
  onRemove: (index: number) => void
  disabled?: boolean
}

function isVideo(file: File) {
  return file.type.startsWith('video/')
}

function FileThumb({ file, index, onRemove, disabled }: { file: File; index: number; onRemove: (i: number) => void; disabled?: boolean }) {
  const objectUrl = URL.createObjectURL(file)

  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
      {isVideo(file) ? (
        <div className="flex h-full flex-col items-center justify-center gap-1">
          <Film size={28} className="text-ink-3" />
          <span className="max-w-full truncate px-2 text-[10px] text-ink-3">{file.name}</span>
        </div>
      ) : (
        <img
          src={objectUrl}
          alt={file.name}
          className="h-full w-full object-cover"
          onLoad={() => URL.revokeObjectURL(objectUrl)}
        />
      )}
      {!disabled && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 opacity-0 transition-opacity group-hover:opacity-100"
        >
          <X size={11} className="text-white" />
        </button>
      )}
      <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-md bg-black/50 px-1.5 py-0.5">
        {isVideo(file) ? (
          <Film size={10} className="text-white" />
        ) : (
          <Image size={10} className="text-white" />
        )}
        <span className="text-[9px] font-medium text-white">
          {(file.size / (1024 * 1024)).toFixed(1)} MB
        </span>
      </div>
    </div>
  )
}

export default function MediaPreviewGrid({ files, onRemove, disabled }: Props) {
  if (files.length === 0) return null

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
      {files.map((file, i) => (
        <FileThumb key={`${file.name}-${i}`} file={file} index={i} onRemove={onRemove} disabled={disabled} />
      ))}
    </div>
  )
}
