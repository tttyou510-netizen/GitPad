import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { X, Github, KeyRound, Folder, FolderOpen, Eye, EyeOff, Save, Loader2 } from 'lucide-react'
import { gitpadApi } from '../api/gitpadApi'
import GitPadLogo from './GitPadLogo'

export default function SettingsModal({
  isOpen,
  initialConfig,
  canDismiss,
  onClose,
  onSave,
}) {
  const [githubToken, setGithubToken] = useState('')
  const [workspacePath, setWorkspacePath] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPickingFolder, setIsPickingFolder] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setGithubToken(initialConfig?.githubToken || '')
      setWorkspacePath(initialConfig?.workspacePath || 'C:\\projects')
    }
  }, [isOpen, initialConfig])

  if (!isOpen) return null

  const handleBrowseWorkspace = async () => {
    setIsPickingFolder(true)
    try {
      const res = await gitpadApi.pickFolder(workspacePath)
      if (!res.cancelled && res.path) {
        setWorkspacePath(res.path)
      }
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not open folder picker.')
    } finally {
      setIsPickingFolder(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await onSave({
        githubToken: githubToken.trim(),
        workspacePath: workspacePath.trim(),
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#30363D] bg-[#161B22] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#30363D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GitPadLogo className="w-8 h-8" />
            <div>
              <h2 className="text-base font-semibold text-[#E6EDF3]">
                GitPad Setup &amp; Settings
              </h2>
              <p className="text-xs text-[#8B949E]">
                Connect GitHub and configure your local projects folder
              </p>
            </div>
          </div>

          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#0D1117] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Option 1: GitHub OAuth */}
          <div className="rounded-xl border border-[#30363D] bg-[#0D1117] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[#E6EDF3]">
              Option 1: Sign in with GitHub OAuth
            </div>
            <p className="text-[11px] text-[#8B949E]">
              Authorize GitPad directly via GitHub OAuth (requires backend OAuth Client ID/Secret).
            </p>
            <a
              href={gitpadApi.oauthLoginUrl}
              className="inline-flex items-center justify-center gap-2 w-full rounded-lg border border-[#30363D] bg-[#161B22] hover:bg-[#1C2128] hover:border-[#8B949E]/60 px-4 py-2.5 text-xs font-semibold text-[#E6EDF3] transition-colors"
            >
              <Github className="w-4 h-4" />
              <span>Continue with GitHub OAuth</span>
            </a>
          </div>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[#30363D]" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-[#8B949E]">
              Or use Personal Access Token
            </span>
            <div className="flex-grow border-t border-[#30363D]" />
          </div>

          {/* Option 2: PAT */}
          <div className="space-y-1.5">
            <label
              htmlFor="github-token"
              className="flex items-center gap-1.5 text-xs font-medium text-[#E6EDF3]"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#8B949E]" />
              <span>GitHub Personal Access Token</span>
            </label>
            <div className="relative">
              <input
                id="github-token"
                type={showToken ? 'text' : 'password'}
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] pl-3.5 pr-10 py-2 text-xs font-mono text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
              />
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B949E] hover:text-[#E6EDF3]"
                title={showToken ? 'Hide token' : 'Show token'}
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#8B949E]">
              Needs <code className="font-mono text-[#E6EDF3]/80">repo</code> and{' '}
              <code className="font-mono text-[#E6EDF3]/80">read:user</code> scopes. Saved locally in{' '}
              <code className="font-mono text-[#E6EDF3]/80">~/.gitpad/config.json</code>.
            </p>
          </div>

          {/* Workspace Path */}
          <div className="space-y-1.5">
            <label
              htmlFor="workspace-path"
              className="flex items-center gap-1.5 text-xs font-medium text-[#E6EDF3]"
            >
              <Folder className="w-3.5 h-3.5 text-[#8B949E]" />
              <span>Local Workspace Path</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="workspace-path"
                type="text"
                value={workspacePath}
                onChange={(e) => setWorkspacePath(e.target.value)}
                placeholder="C:\projects"
                required
                className="flex-1 min-w-0 rounded-lg border border-[#30363D] bg-[#0D1117] px-3.5 py-2 text-xs font-mono text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
              />
              <button
                type="button"
                disabled={isPickingFolder || isSaving}
                onClick={handleBrowseWorkspace}
                title="Browse workspace folder"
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
              GitPad scans subfolders here to match local clones with your GitHub repositories.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#30363D] bg-[#0D1117] px-4 py-2 text-xs font-medium text-[#E6EDF3] hover:bg-[#1C2128] transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#238636] hover:bg-[#2EA043] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 transition-colors"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save &amp; Sync</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
