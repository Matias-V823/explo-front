import { useState } from 'react'
import { Check, Copy, Hash, Save, Send, Sparkles } from 'lucide-react'
import type { AiPost } from '../../types/aiPost'
import type { UpdateAiPostPayload } from '../../types/aiPost'
import type { SocialPlatform } from '../../types/social'
import VideoThumbnail from './VideoThumbnail'
import PlatformSelector from '../social-publisher/PlatformSelector'
import TikTokContentCard from '../social-publisher/TikTokContentCard'
import FacebookContentCard from '../social-publisher/FacebookContentCard'
import PublishModal from '../social-publisher/PublishModal'
import { useSocialStore } from '../../store/socialStore'

interface Props {
  post: AiPost
  onSave: (payload: UpdateAiPostPayload) => void
  onPostUpdated?: (updated: AiPost) => void
}

type Tab = 'content' | 'platforms'

export default function AiResultCard({ post, onSave, onPostUpdated }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('content')
  const [title, setTitle] = useState(post.title ?? '')
  const [description, setDescription] = useState(post.description ?? '')
  const [hashtags, setHashtags] = useState((post.hashtags ?? []).join(', '))
  const [socialCopy, setSocialCopy] = useState(post.socialCopy ?? '')
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([])

  const { isConnected, generateContent, isGeneratingContent, generateError } = useSocialStore()
  const connectedPlatforms: SocialPlatform[] = (['tiktok', 'facebook'] as SocialPlatform[]).filter(isConnected)
  const currentPlatformContent = post.platformContent

  function handleCopy() {
    navigator.clipboard.writeText(socialCopy).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleSave() {
    onSave({
      title,
      description,
      hashtags: hashtags.split(',').map((t) => t.trim()).filter(Boolean),
      socialCopy,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleGeneratePlatformContent() {
    if (selectedPlatforms.length === 0) return
    try {
      const updated = await generateContent(post.id, selectedPlatforms)
      onPostUpdated?.(updated)
    } catch {}
  }

  return (
    <>
      <div className="rounded-xl border border-[rgba(0,0,0,0.08)] bg-white">
        <div className="flex gap-0.5 border-b border-[rgba(0,0,0,0.08)] p-1">
          {(['content', 'platforms'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={[
                'h-8 rounded-lg px-4 text-xs font-semibold transition-all',
                activeTab === t ? 'bg-ink text-white' : 'text-ink-3 hover:text-ink',
              ].join(' ')}
            >
              {t === 'content' ? 'Contenido' : 'Redes sociales'}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === 'content' && (
            <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                    Título
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-[rgba(0,0,0,0.1)] bg-zinc-50 px-3.5 text-sm text-ink outline-none focus:border-ink/30 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                    Descripción
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full resize-none rounded-[10px] border border-[rgba(0,0,0,0.1)] bg-zinc-50 px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink/30 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                    <Hash size={11} />
                    Hashtags
                    <span className="font-normal normal-case tracking-normal text-ink-3">(separados por coma)</span>
                  </label>
                  <input
                    value={hashtags}
                    onChange={(e) => setHashtags(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-[rgba(0,0,0,0.1)] bg-zinc-50 px-3.5 text-sm text-ink outline-none focus:border-ink/30 focus:bg-white"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {hashtags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                      <span key={tag} className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-ink-3">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                    Copy para redes sociales
                  </label>
                  <div className="relative">
                    <textarea
                      value={socialCopy}
                      onChange={(e) => setSocialCopy(e.target.value)}
                      rows={5}
                      className="w-full resize-none rounded-[10px] border border-[rgba(0,0,0,0.1)] bg-zinc-50 px-3.5 py-2.5 pr-10 text-sm text-ink outline-none focus:border-ink/30 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-ink-3 hover:bg-zinc-200 hover:text-ink"
                    >
                      {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowPublishModal(true)}
                    className="flex h-10 items-center gap-2 rounded-[10px] border border-[rgba(0,0,0,0.1)] px-5 text-sm font-semibold text-ink-3 hover:bg-zinc-50 hover:text-ink"
                  >
                    <Send size={14} />
                    Publicar
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-2 active:bg-ink"
                  >
                    {saved ? <Check size={15} /> : <Save size={15} />}
                    {saved ? 'Guardado' : 'Guardar cambios'}
                  </button>
                </div>
              </div>

              {post.processedVideoUrl && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                    Preview del video
                  </p>
                  <VideoThumbnail url={post.processedVideoUrl} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'platforms' && (
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.6px] text-ink">
                  Generar contenido para
                </p>
                <PlatformSelector
                  selected={selectedPlatforms}
                  onChange={setSelectedPlatforms}
                  connectedPlatforms={connectedPlatforms}
                  disabled={isGeneratingContent}
                />
              </div>

              {generateError && (
                <p className="rounded-[10px] bg-red-50 px-4 py-2.5 text-sm text-red-600">
                  {generateError}
                </p>
              )}

              {selectedPlatforms.length > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleGeneratePlatformContent}
                    disabled={isGeneratingContent}
                    className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-2 disabled:opacity-40"
                  >
                    <Sparkles size={14} />
                    {isGeneratingContent ? 'Generando...' : 'Generar con IA'}
                  </button>
                </div>
              )}

              {currentPlatformContent?.tiktok && selectedPlatforms.includes('tiktok') && (
                <TikTokContentCard content={currentPlatformContent.tiktok} />
              )}

              {currentPlatformContent?.facebook && selectedPlatforms.includes('facebook') && (
                <FacebookContentCard content={currentPlatformContent.facebook} />
              )}

              {!currentPlatformContent && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[rgba(0,0,0,0.1)] bg-zinc-50 py-12 text-center">
                  <Sparkles size={28} className="text-ink-4" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Contenido por plataforma</p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      Selecciona las plataformas y la IA generará contenido optimizado para cada una
                    </p>
                  </div>
                </div>
              )}

              {currentPlatformContent && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPublishModal(true)}
                    className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-2"
                  >
                    <Send size={14} />
                    Publicar ahora
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showPublishModal && (
        <PublishModal post={post} onClose={() => setShowPublishModal(false)} />
      )}
    </>
  )
}
