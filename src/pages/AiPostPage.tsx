import { Sparkles, Plus, History } from 'lucide-react'
import { useState } from 'react'
import { useAiPostPage } from '../hooks/useAiPostPage'
import MediaDropzone from '../components/ai-post/MediaDropzone'
import MediaPreviewGrid from '../components/ai-post/MediaPreviewGrid'
import JobProgressTracker from '../components/ai-post/JobProgressTracker'
import AiResultCard from '../components/ai-post/AiResultCard'
import AiPostHistoryItem from '../components/ai-post/AiPostHistoryItem'

type Tab = 'create' | 'history'

export default function AiPostPage() {
  const [tab, setTab] = useState<Tab>('create')
  const page = useAiPostPage()

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
            <Sparkles size={17} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">Generador de Posts con IA</h1>
            <p className="text-xs text-ink-3">
              Sube imágenes o videos y la IA genera el contenido listo para publicar
            </p>
          </div>
        </div>

        <div className="mt-5 flex gap-1 rounded-xl border border-[rgba(0,0,0,0.08)] bg-white p-1 w-fit">
          {(['create', 'history'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={[
                'h-8 rounded-lg px-4 text-xs font-semibold transition-all',
                tab === t ? 'bg-ink text-white' : 'text-ink-3 hover:text-ink',
              ].join(' ')}
            >
              {t === 'create' ? 'Crear post' : 'Historial'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'create' && (
        <CreateTab page={page} />
      )}

      {tab === 'history' && (
        <HistoryTab page={page} />
      )}
    </div>
  )
}

function CreateTab({ page }: { page: ReturnType<typeof useAiPostPage> }) {
  const showDropzone = !page.isProcessing && !page.isDone
  const showProgress = page.isProcessing || page.isDone || page.hasFailed

  return (
    <div className="space-y-5">
      {showDropzone && (
        <>
          <MediaDropzone
            onFilesAdded={page.onFilesAdded}
            disabled={page.uploading}
          />

          {page.selectedFiles.length > 0 && (
            <>
              <MediaPreviewGrid
                files={page.selectedFiles}
                onRemove={page.onFileRemoved}
                disabled={page.uploading}
              />

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                  Contexto adicional (opcional)
                </label>
                <input
                  value={page.contextHint}
                  onChange={(e) => page.onContextHintChange(e.target.value)}
                  placeholder="Ej: Departamento nuevo en Providencia, vista al parque..."
                  className="h-10 w-full rounded-[10px] border border-[rgba(0,0,0,0.1)] bg-zinc-50 px-3.5 text-sm text-ink outline-none focus:border-ink/30 focus:bg-white"
                />
              </div>
            </>
          )}

          {page.uploadError && (
            <div className="rounded-[10px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {page.uploadError}
            </div>
          )}

          {page.selectedFiles.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={page.onSubmit}
                disabled={!page.canSubmit}
                className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-6 text-sm font-semibold text-white hover:bg-ink-2 active:bg-ink disabled:opacity-40"
              >
                <Sparkles size={15} />
                {page.uploading ? 'Subiendo archivos...' : 'Generar con IA'}
              </button>
            </div>
          )}
        </>
      )}

      {showProgress && (
        <JobProgressTracker
          status={page.jobStatus}
          progress={page.jobProgress}
          errorMessage={page.uploadError}
        />
      )}

      {page.isDone && page.currentPost && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Resultado generado</h2>
            <button
              type="button"
              onClick={page.onReset}
              className="flex h-8 items-center gap-1.5 rounded-[10px] border border-[rgba(0,0,0,0.1)] px-3 text-xs font-semibold text-ink-3 hover:bg-zinc-50 hover:text-ink"
            >
              <Plus size={13} />
              Nuevo post
            </button>
          </div>
          <AiResultCard post={page.currentPost} onSave={page.onSave} onPostUpdated={page.onPostUpdated} />
        </>
      )}

      {page.hasFailed && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={page.onReset}
            className="h-10 rounded-[10px] border border-[rgba(0,0,0,0.1)] px-5 text-sm font-semibold text-ink hover:bg-zinc-50"
          >
            Intentar de nuevo
          </button>
        </div>
      )}
    </div>
  )
}

function HistoryTab({ page }: { page: ReturnType<typeof useAiPostPage> }) {
  if (page.historyLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-ink-3">
        Cargando historial...
      </div>
    )
  }

  if (page.posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <History size={36} className="text-ink-4" />
        <p className="text-sm text-ink-3">Aún no tienes posts generados</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {page.posts.map((post) => (
        <AiPostHistoryItem key={post.id} post={post} onDelete={page.onDelete} />
      ))}
    </div>
  )
}
