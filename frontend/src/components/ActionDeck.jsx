import { useState } from 'react'
import {
  UploadCloud,
  DownloadCloud,
  Activity,
  GitBranch,
  Plus,
  ExternalLink,
  FolderDown,
  Send,
  Loader2,
  X,
  Check,
  ChevronDown,
  FolderOpen,
  Code,
  Terminal,
  Folder,
  Archive,
  Trash2,
} from 'lucide-react'

const COMMIT_PREFIXES = ['feat:', 'fix:', 'refactor:', 'ui:']

export default function ActionDeck({
  repo,
  branches,
  stashes = [],
  workspacePath,
  busyAction,
  onQuickPush,
  onPull,
  onStatus,
  onClone,
  onSwitchBranch,
  onCreateBranch,
  onOpenTarget,
  onStashPush,
  onStashApply,
  onStashDrop,
}) {
  const [commitMessage, setCommitMessage] = useState('')
  const [showBranchCreator, setShowBranchCreator] = useState(false)
  const [newBranchName, setNewBranchName] = useState('')
  const [showStashDrawer, setShowStashDrawer] = useState(false)
  const [stashNameInput, setStashNameInput] = useState('')

  if (!repo) {
    return (
      <section className="flex-1 flex items-center justify-center p-8 bg-[#0D1117]">
        <div className="max-w-md text-center space-y-3 rounded-xl border border-[#30363D] bg-[#161B22] p-8">
          <FolderOpen className="w-10 h-10 text-[#8B949E] mx-auto" />
          <h2 className="text-base font-semibold text-[#E6EDF3]">
            Select a repository
          </h2>
          <p className="text-xs text-[#8B949E] leading-relaxed">
            Pick a repository from the left sidebar to push commits, pull latest changes, switch branches, or inspect commit history.
          </p>
        </div>
      </section>
    )
  }

  const isBusy = Boolean(busyAction)

  const handlePrefixClick = (prefix) => {
    setCommitMessage((prev) => {
      const stripped = prev.replace(/^(feat|fix|refactor|ui):\s*/i, '')
      return `${prefix} ${stripped}`.trimStart()
    })
  }

  const handleCommitAndPush = async () => {
    const trimmed = commitMessage.trim()
    const messageToUse = trimmed || 'Update via GitPad'
    const ok = await onQuickPush(messageToUse)
    if (ok && trimmed) {
      setCommitMessage('')
    }
  }

  const handleTextareaKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!isBusy) {
        handleCommitAndPush()
      }
    }
  }

  const handleCreateBranchSubmit = async (e) => {
    e.preventDefault()
    const trimmed = newBranchName.trim()
    if (!trimmed) return
    const ok = await onCreateBranch(trimmed)
    if (ok) {
      setNewBranchName('')
      setShowBranchCreator(false)
    }
  }

  const branchOptions =
    branches.length > 0
      ? branches
      : [repo.currentBranch || repo.defaultBranch || 'main']

  return (
    <section className="flex-1 min-w-0 overflow-y-auto p-5 space-y-5 bg-[#0D1117]">
      {/* Repo Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#30363D]">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-[#E6EDF3] truncate">
            {repo.name}
          </h1>

          {repo.isLocal ? (
            <div className="relative inline-flex items-center">
              <GitBranch className="w-3.5 h-3.5 text-[#2F81F7] absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Switch branch"
                value={repo.currentBranch || repo.defaultBranch}
                disabled={isBusy}
                onChange={(e) => onSwitchBranch(e.target.value)}
                className="appearance-none rounded-lg border border-[#30363D] bg-[#161B22] pl-8 pr-7 py-1.5 text-xs font-mono text-[#E6EDF3] hover:border-[#8B949E]/60 focus:outline-none focus:border-[#2F81F7] disabled:opacity-50 cursor-pointer"
              >
                {branchOptions.map((branch) => (
                  <option key={branch} value={branch} className="bg-[#161B22]">
                    {branch}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#8B949E] absolute right-2 pointer-events-none" />
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#161B22] px-2.5 py-1 text-xs font-mono text-[#8B949E]">
              <GitBranch className="w-3.5 h-3.5" />
              {repo.defaultBranch}
            </span>
          )}

          {repo.isLocal && repo.hasChanges && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D29922]/40 bg-[#D29922]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#D29922]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D29922]" />
              Uncommitted changes
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {repo.isLocal && (
            <div className="flex items-center gap-1 bg-[#161B22] border border-[#30363D] rounded-lg p-1 text-xs">
              <button
                type="button"
                onClick={() => onOpenTarget?.('vscode')}
                title="Open in VS Code (code .)"
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#0D1117] text-[#8B949E] hover:text-[#2F81F7] transition-colors"
              >
                <Code className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">VS Code</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTarget?.('idea')}
                title="Open in IntelliJ IDEA"
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#0D1117] text-[#8B949E] hover:text-[#A371F7] transition-colors"
              >
                <span className="font-bold font-mono text-[11px]">IJ</span>
                <span className="hidden sm:inline">IntelliJ</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTarget?.('terminal')}
                title="Open CMD Terminal in repo folder"
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#0D1117] text-[#8B949E] hover:text-[#3FB950] transition-colors"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Terminal</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTarget?.('explorer')}
                title="Open in Windows Explorer"
                className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-[#0D1117] text-[#8B949E] hover:text-[#D29922] transition-colors"
              >
                <Folder className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Folder</span>
              </button>
            </div>
          )}

          {repo.isLocal && (
            <button
              type="button"
              onClick={() => setShowStashDrawer((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                showStashDrawer
                  ? 'border-[#2F81F7] bg-[#2F81F7]/15 text-[#E6EDF3]'
                  : 'border-[#30363D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3] hover:border-[#8B949E]/60'
              }`}
            >
              <Archive className="w-3.5 h-3.5 text-[#D29922]" />
              <span>Stashes</span>
              <span className="rounded-full bg-[#0D1117] border border-[#30363D] px-1.5 py-0.2 text-[10px] font-mono text-[#E6EDF3]">
                {stashes.length}
              </span>
            </button>
          )}

          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#161B22] px-3 py-1.5 text-xs font-medium text-[#E6EDF3] hover:border-[#2F81F7]/60 hover:text-[#2F81F7] transition-colors"
          >
            <span>Open on GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Deck Content */}
      {!repo.isLocal ? (
        <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-8 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#2F81F7]/15 border border-[#2F81F7]/30 flex items-center justify-center">
            <FolderDown className="w-7 h-7 text-[#2F81F7]" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-[#E6EDF3]">
              Repository is Remote Only
            </h2>
            <p className="text-xs text-[#8B949E] leading-relaxed">
              This repository is not cloned into your local workspace{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#0D1117] border border-[#30363D] text-[#E6EDF3] font-mono">
                {workspacePath || 'Not configured'}
              </code>
              . Clone it to unlock GitPad controls.
            </p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClone}
            className="inline-flex items-center gap-2.5 rounded-xl bg-[#2F81F7] hover:bg-[#388BFD] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2F81F7]/20 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            {busyAction === 'clone' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FolderDown className="w-4 h-4" />
            )}
            <span>Clone to Workspace</span>
          </button>
        </div>
      ) : (
        <>
          {/* Local Path Pill */}
          <div className="text-[11px] font-mono text-[#8B949E] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[#8B949E]/70">Local path:</span>
              <span className="px-2 py-0.5 rounded bg-[#161B22] border border-[#30363D] text-[#E6EDF3]/90 truncate">
                {repo.localPath}
              </span>
            </div>
          </div>

          {/* Stashes Drawer / Manager Panel */}
          {showStashDrawer && (
            <div className="rounded-xl border border-[#D29922]/40 bg-[#161B22] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#30363D] pb-2">
                <span className="text-xs font-semibold text-[#E6EDF3] flex items-center gap-1.5">
                  <Archive className="w-4 h-4 text-[#D29922]" />
                  Named Stashes ({stashes.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowStashDrawer(false)}
                  className="text-[#8B949E] hover:text-[#E6EDF3]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Create Stash Form */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={stashNameInput}
                  onChange={(e) => setStashNameInput(e.target.value)}
                  placeholder="Stash description / label (e.g. WIP auth fix)..."
                  className="flex-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
                />
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={async () => {
                    await onStashPush?.(stashNameInput)
                    setStashNameInput('')
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D29922] hover:bg-[#E3B341] px-3 py-1.5 text-xs font-semibold text-black transition-colors disabled:opacity-50"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Save Stash</span>
                </button>
              </div>

              {/* Stashes List */}
              {stashes.length === 0 ? (
                <div className="py-3 text-center text-xs text-[#8B949E]">
                  No saved stashes found for this repository.
                </div>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {stashes.map((s) => (
                    <div
                      key={s.index}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#30363D] bg-[#0D1117] p-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-[#2F81F7] font-bold">{s.index}</span>
                          {s.branch && (
                            <span className="rounded bg-[#161B22] border border-[#30363D] px-1.5 py-0.2 text-[#8B949E]">
                              {s.branch}
                            </span>
                          )}
                        </div>
                        <p className="text-[#E6EDF3] mt-0.5 truncate">{s.message}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onStashApply?.(s.index)}
                          className="rounded-md border border-[#3FB950]/50 bg-[#238636]/20 px-2 py-1 text-[11px] font-medium text-[#3FB950] hover:bg-[#238636] hover:text-white transition-colors disabled:opacity-50"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onStashDrop?.(s.index)}
                          className="rounded-md border border-[#F85149]/40 bg-[#F85149]/15 p-1 text-[#F85149] hover:bg-[#F85149] hover:text-white transition-colors disabled:opacity-50"
                          title="Drop stash"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4 Tactile Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Quick Push (Green) */}
            <button
              type="button"
              disabled={isBusy}
              onClick={handleCommitAndPush}
              className="group relative flex items-center justify-between rounded-xl bg-[#238636] hover:bg-[#2EA043] border border-[#3FB950]/40 px-5 py-4 text-left text-white shadow-md shadow-[#238636]/15 active:scale-[0.99] transition-all disabled:opacity-50"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                  {busyAction === 'push' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <UploadCloud className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold">Quick Push</div>
                  <div className="text-[11px] text-white/80">
                    Stage all, commit &amp; push
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded">
                git push
              </span>
            </button>

            {/* Pull Latest (Blue) */}
            <button
              type="button"
              disabled={isBusy}
              onClick={onPull}
              className="group relative flex items-center justify-between rounded-xl bg-[#2F81F7] hover:bg-[#388BFD] border border-[#58A6FF]/40 px-5 py-4 text-left text-white shadow-md shadow-[#2F81F7]/15 active:scale-[0.99] transition-all disabled:opacity-50"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                  {busyAction === 'pull' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <DownloadCloud className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold">Pull Latest</div>
                  <div className="text-[11px] text-white/80">
                    Sync remote updates
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded">
                git pull
              </span>
            </button>

            {/* Git Status (Slate) */}
            <button
              type="button"
              disabled={isBusy}
              onClick={onStatus}
              className="group relative flex items-center justify-between rounded-xl bg-[#161B22] hover:bg-[#1C2128] border border-[#30363D] hover:border-[#8B949E]/60 px-5 py-4 text-left text-[#E6EDF3] active:scale-[0.99] transition-all disabled:opacity-50"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#0D1117] border border-[#30363D] flex items-center justify-center text-[#8B949E] group-hover:text-[#E6EDF3]">
                  {busyAction === 'status' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#2F81F7]" />
                  ) : (
                    <Activity className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold">Git Status</div>
                  <div className="text-[11px] text-[#8B949E]">
                    Inspect modified &amp; untracked files
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-[#0D1117] border border-[#30363D] text-[#8B949E] px-2 py-0.5 rounded">
                status
              </span>
            </button>

            {/* New Branch (Opens inline creator) */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setShowBranchCreator((prev) => !prev)}
              className={`group relative flex items-center justify-between rounded-xl border px-5 py-4 text-left active:scale-[0.99] transition-all disabled:opacity-50 ${
                showBranchCreator
                  ? 'bg-[#2F81F7]/15 border-[#2F81F7] text-[#E6EDF3]'
                  : 'bg-[#161B22] hover:bg-[#1C2128] border-[#30363D] hover:border-[#2F81F7]/60 text-[#E6EDF3]'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#2F81F7]/15 border border-[#2F81F7]/30 flex items-center justify-center text-[#2F81F7]">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">New Branch</div>
                  <div className="text-[11px] text-[#8B949E]">
                    Create &amp; switch immediately
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-[#0D1117] border border-[#30363D] text-[#8B949E] px-2 py-0.5 rounded">
                checkout -b
              </span>
            </button>
          </div>

          {/* Inline Branch Creator */}
          {showBranchCreator && (
            <form
              onSubmit={handleCreateBranchSubmit}
              className="rounded-xl border border-[#2F81F7]/50 bg-[#161B22] p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="flex items-center gap-2 flex-1">
                <GitBranch className="w-4 h-4 text-[#2F81F7] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="e.g. feat/dark-mode-toggle"
                  className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-xs font-mono text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7]"
                />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="submit"
                  disabled={isBusy || !newBranchName.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F81F7] hover:bg-[#388BFD] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 transition-colors"
                >
                  {busyAction === 'branch' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Create &amp; Switch</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowBranchCreator(false)
                    setNewBranchName('')
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-[#30363D] bg-[#0D1117] p-2 text-[#8B949E] hover:text-[#E6EDF3] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {/* Commit Message Box */}
          <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="commit-message"
                className="text-xs font-semibold text-[#E6EDF3]"
              >
                Commit Message
              </label>

              {/* Quick Prefix Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {COMMIT_PREFIXES.map((prefix) => (
                  <button
                    key={prefix}
                    type="button"
                    onClick={() => handlePrefixClick(prefix)}
                    className="rounded-md border border-[#30363D] bg-[#0D1117] hover:border-[#2F81F7]/60 hover:text-[#2F81F7] px-2 py-0.5 text-[11px] font-mono text-[#8B949E] transition-colors"
                  >
                    {prefix}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="commit-message"
              rows={3}
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Describe your changes... (Tip: Ctrl + Enter to Commit & Push)"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3.5 py-2.5 text-sm text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7] resize-none transition-colors"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#8B949E]">
                Shortcut:{' '}
                <kbd className="rounded border border-[#30363D] bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px] text-[#E6EDF3]">
                  Ctrl + Enter
                </kbd>
              </span>

              <button
                type="button"
                disabled={isBusy}
                onClick={handleCommitAndPush}
                className="inline-flex items-center gap-2 rounded-lg bg-[#238636] hover:bg-[#2EA043] px-4 py-2 text-xs font-semibold text-white shadow-sm active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {busyAction === 'push' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Commit &amp; Push</span>
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
