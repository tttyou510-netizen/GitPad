import { useMemo, useState } from 'react'
import {
  Search,
  CheckCircle2,
  Cloud,
  GitBranch,
  FolderGit2,
  Loader2,
  Plus,
  DownloadCloud,
} from 'lucide-react'

export default function RepoSidebar({
  repos,
  selectedRepo,
  onSelectRepo,
  onOpenCreateRepo,
  onPullAll,
  isPullingAll,
  isLoading,
}) {
  const [query, setQuery] = useState('')

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return repos
    return repos.filter(
      (repo) =>
        repo.name.toLowerCase().includes(q) ||
        repo.fullName.toLowerCase().includes(q)
    )
  }, [repos, query])

  const localCount = useMemo(
    () => repos.filter((r) => r.isLocal).length,
    [repos]
  )

  return (
    <aside className="w-full lg:w-72 xl:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-[#30363D] bg-[#161B22] flex flex-col min-h-0 max-h-64 lg:max-h-none">
      {/* Sidebar Header & Search */}
      <div className="p-3 border-b border-[#30363D] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Repositories</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#8B949E] bg-[#0D1117] border border-[#30363D] rounded-full px-2 py-0.5">
              {localCount}/{repos.length} local
            </span>
            <button
              type="button"
              disabled={isPullingAll}
              onClick={onPullAll}
              title="Pull all local repositories at once"
              className="inline-flex items-center gap-1 rounded-md bg-[#2F81F7] hover:bg-[#388BFD] px-2 py-1 text-[11px] font-semibold text-white transition-colors disabled:opacity-50"
            >
              <DownloadCloud className={`w-3 h-3 ${isPullingAll ? 'animate-bounce' : ''}`} />
              <span>Pull All</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreateRepo}
              title="Create a new GitHub repository"
              className="inline-flex items-center gap-1 rounded-md bg-[#238636] hover:bg-[#2EA043] px-2 py-1 text-[11px] font-semibold text-white transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>New Repo</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8B949E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter repositories..."
            className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] pl-8 pr-3 py-1.5 text-xs text-[#E6EDF3] placeholder-[#8B949E] focus:outline-none focus:border-[#2F81F7] transition-colors"
          />
        </div>
      </div>

      {/* Repo List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading && repos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-xs text-[#8B949E] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#2F81F7]" />
            <span>Syncing GitHub repositories...</span>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="text-center py-8 px-3 text-xs text-[#8B949E]">
            {repos.length === 0
              ? 'No repositories found. Connect your GitHub account in Settings.'
              : `No repositories matching "${query}".`}
          </div>
        ) : (
          filteredRepos.map((repo) => {
            const isSelected = selectedRepo?.fullName === repo.fullName
            return (
              <button
                key={repo.fullName}
                type="button"
                onClick={() => onSelectRepo(repo)}
                className={`w-full text-left rounded-lg px-3 py-2.5 border transition-all flex items-center justify-between gap-2.5 group ${
                  isSelected
                    ? 'bg-[#1C2128] border-[#2F81F7]/70 shadow-sm'
                    : 'bg-transparent border-transparent hover:bg-[#0D1117]/70 hover:border-[#30363D]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-medium truncate ${
                        isSelected ? 'text-[#E6EDF3]' : 'text-[#E6EDF3]/90 group-hover:text-[#E6EDF3]'
                      }`}
                    >
                      {repo.name}
                    </span>
                    {repo.isLocal && repo.hasChanges && (
                      <span
                        title="Uncommitted local changes"
                        className="w-2 h-2 rounded-full bg-[#D29922] shrink-0 ring-2 ring-[#D29922]/25"
                      />
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#8B949E]">
                    {repo.isLocal ? (
                      <span className="inline-flex items-center gap-1 text-[#3FB950]">
                        <span className="font-medium">Synced</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#8B949E]">
                        <span>Remote Only</span>
                      </span>
                    )}
                    <span className="text-[#30363D]">•</span>
                    <span className="inline-flex items-center gap-1 truncate font-mono">
                      <GitBranch className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {repo.currentBranch || repo.defaultBranch}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Status Badge Icons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {repo.isLocal ? (
                    <span
                      title="Synced locally"
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#238636]/20 text-[#3FB950] border border-[#238636]/40"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span
                      title="Remote only — click Clone to Workspace"
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0D1117] text-[#8B949E] border border-[#30363D]"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
