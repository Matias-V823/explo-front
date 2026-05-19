import { useDropzone } from 'react-dropzone'
import { Upload } from 'lucide-react'

interface Props {
  onFilesAdded: (files: File[]) => void
  disabled?: boolean
}

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/webm': ['.webm'],
}

export default function MediaDropzone({ onFilesAdded, disabled }: Props) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPTED_TYPES,
    maxSize: 500 * 1024 * 1024,
    onDrop: onFilesAdded,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      className={[
        'flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed',
        'cursor-pointer transition-all duration-200 px-8 py-12 text-center select-none',
        isDragActive
          ? 'border-ink bg-ink/5 scale-[1.01]'
          : 'border-[rgba(0,0,0,0.15)] hover:border-ink/40 hover:bg-zinc-50',
        disabled ? 'opacity-40 cursor-not-allowed' : '',
      ].join(' ')}
    >
      <input {...getInputProps()} />
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100">
        <Upload size={22} className="text-ink-3" />
      </div>
      {isDragActive ? (
        <p className="text-sm font-medium text-ink">Suelta los archivos aquí</p>
      ) : (
        <>
          <p className="text-sm font-semibold text-ink">
            Arrastra imágenes o videos aquí
          </p>
          <p className="text-xs text-ink-3">
            JPG, PNG, WEBP · MP4, MOV, WEBM · Máx. 500 MB por archivo
          </p>
          <button
            type="button"
            className="mt-1 h-8 rounded-[10px] bg-ink px-4 text-xs font-semibold text-white hover:bg-ink-2 active:bg-ink"
          >
            Seleccionar archivos
          </button>
        </>
      )}
    </div>
  )
}
