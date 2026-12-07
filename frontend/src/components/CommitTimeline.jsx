import { useState } from 'react'
import { History, RotateCcw, Loader2, GitCommitHorizontal } from 'lucide-react'

export default function CommitTimeline({
  repo,
  commits,
  isLoading,
  busyAction,
  onRevert,
}) {
  const [confirmHash, setConfirmHash] = useState(null)

  const handleRevertClick = async (hash) => {
    if (confirmHash !== hash) {
      setConfirmHash(hash)
      return
    }
    setConfirmHash(null)
    await onRevert(hash)
  }

  return (
    <aside className="w-full xl:w-96 shrink-0 border-t xl:border-t-0 xl:border-l border-[#30363D] bg-[#161B22] flex flex-col min-h-0 max-h-80 xl:max-h-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#30363D] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
          <History className="w-3.5 h-3.5 text-[#3FB950]" />
          <span>Recent Versions</span>
        </div>
        {repo?.isLocal && (
          <span className="text-[11px] text-[#8B949E] font-mono">
            {commits.length} commits
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {!repo || !repo.isLocal ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 space-y-2">
            <GitCommitHorizontal className="w-8 h-8 text-[#30363D]" />
            <p className="text-xs text-[#8B949E]">
              {repo
                ? 'Clone this repository to inspect and revert commit versions.'
                : 'Select a local repository to view its commit timeline.'}
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-10 text-xs text-[#8B949E] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#2F81F7]" />
            <span>Loading commit history...</span>
          </div>
        ) : commits.length === 0 ? (
          <div className="text-center py-10 text-xs text-[#8B949E]">
            No commits found on this branch yet.
          </div>
        ) : (
          <div className="relative pl-5 space-y-4">
            {/* Vertical timeline line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-[#30363D]" />

            {commits.map((commit, idx) => {
              const isConfirming = confirmHash === commit.hash
              const isRevertingThis = busyAction === `revert:${commit.hash}`

              return (
                <div key={`${commit.hash}-${idx}`} className="relative group">
                  {/* Timeline Node */}
                  <span
                    className={`absolute -left-5 top-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#161B22] ${
                      idx === 0
                        ? 'border-[#3FB950] ring-4 ring-[#3FB950]/15'
                        : 'border-[#2F81F7]'
                    }`}
                  />

                  <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3 hover:border-[#8B949E]/50 transition-colors space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-[#E6EDF3] leading-snug break-words">
                        {commit.message}
                      </p>
                      <span className="shrink-0 rounded bg-[#161B22] border border-[#30363D] px-1.5 py-0.5 font-mono text-[10px] text-[#2F81F7]">
                        {commit.hash}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#8B949E]">
                      <div className="truncate">
                        <span className="text-[#E6EDF3]/80">{commit.author}</span>
                        <span className="mx-1.5 text-[#30363D]">•</span>
                        <span>{commit.relativeTime}</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isConfirming && (
                          <button
                            type="button"
                            onClick={() => setConfirmHash(null)}
                            className="rounded px-1.5 py-0.5 text-[10px] text-[#8B949E] hover:text-[#E6EDF3] border border-[#30363D]"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={Boolean(busyAction)}
                          onClick={() => handleRevertClick(commit.hash)}
                          title="Safely revert this commit (git revert --no-edit)"
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium border transition-colors disabled:opacity-50 ${
                            isConfirming
                              ? 'bg-[#F85149]/20 border-[#F85149] text-[#F85149]'
                              : 'bg-[#161B22] border-[#30363D] text-[#8B949E] hover:text-[#F85149] hover:border-[#F85149]/60'
                          }`}
                        >
                          {isRevertingThis ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <RotateCcw className="w-3 h-3" />
                          )}
                          <span>{isConfirming ? 'Confirm?' : 'Revert'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </aside>
  )
}
