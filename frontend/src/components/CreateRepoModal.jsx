import { useState } from 'react'
import toast from 'react-hot-toast'
import { X, FolderPlus, Lock, Globe, Folder, FolderOpen, Loader2 } from 'lucide-react'
import { gitpadApi } from '../api/gitpadApi'

export default function CreateRepoModal({
  isOpen,
  workspacePath,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(true)
  const [localPath, setLocalPath] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPickingFolder, setIsPickingFolder] = useState(false)

  if (!isOpen) return null

  const defaultTargetPreview = workspacePath
    ? `${workspacePath.replace(/[\\/]+$/, '')}\\${name.trim() || '<repo-name>'}`
    : 'Configure workspace path in Settings or enter a folder below'

  const handleBrowseFolder = async () => {
    setIsPickingFolder(true)
    try {
      const res = await gitpadApi.pickFolder(localPath || workspacePath)
      if (!res.cancelled && res.path) {
        setLocalPath(res.path)
      }
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not open folder picker.')
    } finally {
      setIsPickingFolder(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return

    setIsSubmitting(true)
    try {
      const ok = await onCreate({
        name: cleanName,
        description: description.trim(),
        isPrivate,
        localPath: localPath.trim(),
      })
      if (ok) {
        setName('')
        setDescription('')
        setIsPrivate(true)
        setLocalPath('')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#30363D] bg-[#161B22] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#30363D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#238636]/20 border border-[#238636]/40 flex items-center justify-center text-[#3FB950]">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#E6EDF3]">
                Create New GitHub Repository
              </h2>
              <p className="text-xs text-[#8B949E]">
                Creates repo on GitHub, initializes Git locally, and pushes main
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#0D1117] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Repository Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="new-repo-name"
              className="text-xs font-medium text-[#E6EDF3]"
            >
              Repository Name <span className="text-[#F85149]">*</span>
            </label>
            <input
              id="new-repo-name"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. my-awesome-app"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3.5 py-2 text-xs font-mono text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="new-repo-desc"
              className="text-xs font-medium text-[#E6EDF3]"
            >
              Description <span className="text-[#8B949E]">(optional)</span>
            </label>
            <input
              id="new-repo-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of your project"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3.5 py-2 text-xs text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
            />
          </div>

          {/* Visibility Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#E6EDF3]">
              Visibility
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  !isPrivate
                    ? 'border-[#2F81F7] bg-[#2F81F7]/15 text-[#E6EDF3]'
                    : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:border-[#8B949E]/50'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0 text-[#2F81F7]" />
                <div>
                  <div className="text-xs font-semibold">Public</div>
                  <div className="text-[10px] opacity-80">Anyone can see it</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  isPrivate
                    ? 'border-[#D29922] bg-[#D29922]/15 text-[#E6EDF3]'
                    : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:border-[#8B949E]/50'
                }`}
              >
                <Lock className="w-4 h-4 shrink-0 text-[#D29922]" />
                <div>
                  <div className="text-xs font-semibold">Private</div>
                  <div className="text-[10px] opacity-80">Only you have access</div>
                </div>
              </button>
            </div>
          </div>

          {/* Optional Local Folder Path */}
          <div className="space-y-1.5">
            <label
              htmlFor="new-repo-path"
              className="flex items-center gap-1.5 text-xs font-medium text-[#E6EDF3]"
            >
              <Folder className="w-3.5 h-3.5 text-[#8B949E]" />
              <span>Local Folder Path</span>
              <span className="text-[#8B949E]">(optional)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="new-repo-path"
                type="text"
                value={localPath}
                onChange={(e) => setLocalPath(e.target.value)}
                placeholder={defaultTargetPreview}
                className="flex-1 min-w-0 rounded-lg border border-[#30363D] bg-[#0D1117] px-3.5 py-2 text-xs font-mono text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
              />
              <button
                type="button"
                disabled={isPickingFolder || isSubmitting}
                onClick={handleBrowseFolder}
                title="Browse folder on your PC"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#1C2128] hover:border-[#2F81F7]/60 px-3 py-2 text-xs font-medium text-[#E6EDF3] disabled:opacity-50 transition-colors"
              >
                {isPickingFolder ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2F81F7]" />
                ) : (
                  <FolderOpen className="w-3.5 h-3.5 text-[#2F81F7]" />
                )}
                <span>Browse...</span>
              </button>
            </div>
            <p className="text-[11px] text-[#8B949E]">
              Leave empty to auto-create inside your workspace, or browse/paste an existing project folder to publish it to GitHub.
            </p>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-lg border border-[#30363D] bg-[#0D1117] px-4 py-2 text-xs font-medium text-[#E6EDF3] hover:bg-[#1C2128] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#238636] hover:bg-[#2EA043] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FolderPlus className="w-3.5 h-3.5" />
              )}
              <span>{isSubmitting ? 'Creating...' : 'Create & Push'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
