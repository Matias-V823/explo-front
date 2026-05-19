import { useEffect } from 'react'
import { useAiPostStore } from '../store/aiPostStore'
import type { AiPost, UpdateAiPostPayload } from '../types/aiPost'

export function useAiPostPage() {
  const store = useAiPostStore()

  useEffect(() => {
    store.loadHistory()
    return () => {
      store.stopPolling()
    }
  }, [])

  const isProcessing =
    store.jobStatus !== null &&
    store.jobStatus !== 'completed' &&
    store.jobStatus !== 'failed' &&
    store.jobStatus !== 'not_found'

  const isDone = store.jobStatus === 'completed'
  const hasFailed = store.jobStatus === 'failed'

  const canSubmit = store.selectedFiles.length > 0 && !store.uploading && !isProcessing

  function handleSave(payload: UpdateAiPostPayload) {
    if (!store.activePostId) return
    store.savePost(store.activePostId, payload)
  }

  function handleDelete(postId: string) {
    store.removePost(postId)
  }

  function handlePostUpdated(updated: AiPost) {
    if (store.currentPost?.id === updated.id) {
      useAiPostStore.setState({ currentPost: updated })
    }
    useAiPostStore.setState((s) => ({
      posts: s.posts.map((p) => (p.id === updated.id ? updated : p)),
    }))
  }

  return {
    selectedFiles: store.selectedFiles,
    contextHint: store.contextHint,
    uploading: store.uploading,
    uploadError: store.uploadError,
    isProcessing,
    isDone,
    hasFailed,
    canSubmit,
    jobStatus: store.jobStatus,
    jobProgress: store.jobProgress,
    currentPost: store.currentPost,
    posts: store.posts,
    historyLoading: store.historyLoading,
    onFilesAdded: (files: File[]) => store.setFiles([...store.selectedFiles, ...files]),
    onFileRemoved: store.removeFile,
    onContextHintChange: store.setContextHint,
    onSubmit: store.submit,
    onSave: handleSave,
    onDelete: handleDelete,
    onPostUpdated: handlePostUpdated,
    onReset: store.reset,
  }
}
