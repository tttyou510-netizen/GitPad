import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { gitpadApi } from './api/gitpadApi'
import Header from './components/Header'
import RepoSidebar from './components/RepoSidebar'
import ActionDeck from './components/ActionDeck'
import CommitTimeline from './components/CommitTimeline'
import TerminalConsole from './components/TerminalConsole'
import SettingsModal from './components/SettingsModal'
import CreateRepoModal from './components/CreateRepoModal'

export default function App() {
  const [config, setConfig] = useState({ githubToken: '', workspacePath: '' })
  const [user, setUser] = useState(null)
  const [repos, setRepos] = useState([])
  const [selectedRepoName, setSelectedRepoName] = useState(null)

  const [commits, setCommits] = useState([])
  const [branches, setBranches] = useState([])

  const [isSyncing, setIsSyncing] = useState(false)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [busyAction, setBusyAction] = useState(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isCreateRepoOpen, setIsCreateRepoOpen] = useState(false)
  const [isShuttingDown, setIsShuttingDown] = useState(false)
  const [logs, setLogs] = useState([])

  const selectedRepo =
    repos.find((r) => r.fullName === selectedRepoName) || repos[0] || null

  const appendLog = useCallback((command, result) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    setLogs((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        command,
        success: Boolean(result.success),
        output: result.output || '',
      },
    ])
  }, [])

  const loadRepoDetails = useCallback(async (repo) => {
    if (!repo || !repo.isLocal || !repo.localPath) {
      setCommits([])
      setBranches([])
      return
    }
    setIsLoadingDetails(true)
    try {
      const [commitList, branchData] = await Promise.all([
        gitpadApi.getCommits(repo.localPath),
        gitpadApi.getBranches(repo.localPath),
      ])
      setCommits(commitList)
      setBranches(branchData.branches || [])
    } catch {
      setCommits([])
      setBranches([])
    } finally {
      setIsLoadingDetails(false)
    }
  }, [])

  const syncWorkspace = useCallback(async (preferredFullName = null) => {
    setIsSyncing(true)
    try {
      const [userRes, repoList] = await Promise.all([
        gitpadApi.getGitHubUser().catch(() => null),
        gitpadApi.getRepos(),
      ])
      setUser(userRes)
      setRepos(repoList)

      setSelectedRepoName((prev) => {
        const target = preferredFullName || prev
        if (target && repoList.some((r) => r.fullName === target)) {
          return target
        }
        const firstLocal = repoList.find((r) => r.isLocal)
        return firstLocal?.fullName || repoList[0]?.fullName || null
      })
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to sync GitHub repositories.')
    } finally {
      setIsSyncing(false)
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authStatus = params.get('auth')
    const authError = params.get('auth_error')

    if (authStatus === 'success') {
      toast.success('Connected with GitHub OAuth!')
      window.history.replaceState({}, '', window.location.pathname)
    } else if (authError) {
      toast.error(authError)
      window.history.replaceState({}, '', window.location.pathname)
    }

    async function bootstrap() {
      try {
        const cfg = await gitpadApi.getConfig()
        setConfig(cfg)
        if (!cfg.githubToken) {
          setIsSettingsOpen(true)
        } else {
          await syncWorkspace()
        }
      } catch {
        toast.error('Cannot reach GitPad backend.')
        setIsSettingsOpen(true)
      }
    }

    bootstrap()
  }, [syncWorkspace])

  useEffect(() => {
    loadRepoDetails(selectedRepo)
  }, [selectedRepo?.fullName, selectedRepo?.localPath, selectedRepo?.currentBranch, loadRepoDetails])

  const handleSaveConfig = async (newConfig) => {
    try {
      const saved = await gitpadApi.saveConfig(newConfig)
      setConfig(saved)
      setIsSettingsOpen(false)
      toast.success('Settings saved!')
      if (saved.githubToken) {
        await syncWorkspace()
      }
    } catch {
      toast.error('Failed to save configuration.')
    }
  }

  const handleCreateRepo = async (payload) => {
    try {
      const newRepo = await gitpadApi.createRepo(payload)
      appendLog(
        `create github repo "${newRepo.fullName}" -> git init && git push -u origin main`,
        {
          success: true,
          output: `Created ${newRepo.htmlUrl}\nLocal path: ${newRepo.localPath}\nPushed initial commit to branch '${newRepo.currentBranch}'.`,
        }
      )
      setIsCreateRepoOpen(false)
      toast.success(`Created & pushed ${newRepo.name}!`)
      await syncWorkspace(newRepo.fullName)
      return true
    } catch (err) {
      const errMsg = err?.response?.data?.error || err?.message || 'Failed to create repository.'
      appendLog(`create github repo "${payload.name}"`, {
        success: false,
        output: errMsg,
      })
      toast.error(errMsg)
      return false
    }
  }

  const handleQuit = async () => {
    try {
      await gitpadApi.shutdownApp()
      setIsShuttingDown(true)
      toast.success('GitPad server stopped. You can close this tab.')
    } catch {
      toast.error('Could not stop GitPad server.')
    }
  }

  const runGitAction = async ({ actionKey, commandLabel, executor, successMsg, refreshRepo = true }) => {
    setBusyAction(actionKey)
    try {
      const result = await executor()
      appendLog(commandLabel, result)

      if (result.success) {
        if (successMsg) toast.success(successMsg)
        if (refreshRepo) {
          await syncWorkspace(selectedRepo?.fullName)
          if (selectedRepo?.isLocal) {
            await loadRepoDetails(selectedRepo)
          }
        }
        return true
      }

      toast.error(result.output?.split('\n')[0] || 'Git command failed.')
      return false
    } finally {
      setBusyAction(null)
    }
  }

  const handleQuickPush = (message) =>
    runGitAction({
      actionKey: 'push',
      commandLabel: `git add . && git commit -m "${message}" && git push`,
      executor: () => gitpadApi.quickPush(selectedRepo.localPath, message),
      successMsg: `Pushed ${selectedRepo.name} to GitHub`,
    })

  const handlePull = () =>
    runGitAction({
      actionKey: 'pull',
      commandLabel: `git pull (${selectedRepo.name})`,
      executor: () => gitpadApi.pull(selectedRepo.localPath),
      successMsg: `Pulled latest changes for ${selectedRepo.name}`,
    })

  const handleStatus = () =>
    runGitAction({
      actionKey: 'status',
      commandLabel: `git status (${selectedRepo.name})`,
      executor: () => gitpadApi.status(selectedRepo.localPath),
      successMsg: 'Status updated in terminal',
      refreshRepo: false,
    })

  const handleClone = () =>
    runGitAction({
      actionKey: 'clone',
      commandLabel: `git clone ${selectedRepo.cloneUrl}`,
      executor: () => gitpadApi.cloneRepo(selectedRepo.cloneUrl),
      successMsg: `Cloned ${selectedRepo.name} into workspace`,
    })

  const handleSwitchBranch = (branchName) => {
    if (!branchName || branchName === selectedRepo?.currentBranch) return
    return runGitAction({
      actionKey: 'branch',
      commandLabel: `git checkout ${branchName}`,
      executor: () =>
        gitpadApi.switchOrCreateBranch(selectedRepo.localPath, branchName, false),
      successMsg: `Switched to branch ${branchName}`,
    })
  }

  const handleCreateBranch = (branchName) =>
    runGitAction({
      actionKey: 'branch',
      commandLabel: `git checkout -b ${branchName}`,
      executor: () =>
        gitpadApi.switchOrCreateBranch(selectedRepo.localPath, branchName, true),
      successMsg: `Created & switched to ${branchName}`,
    })

  const handleRevert = (hash) =>
    runGitAction({
      actionKey: `revert:${hash}`,
      commandLabel: `git revert --no-edit ${hash}`,
      executor: () => gitpadApi.revertCommit(selectedRepo.localPath, hash),
      successMsg: `Reverted commit ${hash}`,
    })

  if (isShuttingDown) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0D1117] text-[#E6EDF3] p-6">
        <div className="max-w-md rounded-2xl border border-[#30363D] bg-[#161B22] p-8 text-center space-y-3">
          <h1 className="text-lg font-semibold">GitPad Stopped</h1>
          <p className="text-xs text-[#8B949E]">
            The background GitPad server has shut down cleanly. You can close this browser tab now.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0D1117] text-[#E6EDF3]">
      <Header
        user={user}
        isRefreshing={isSyncing}
        onRefresh={() => syncWorkspace(selectedRepo?.fullName)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onQuit={handleQuit}
      />

      {/* Main 3-Column Control Area */}
      <main className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <RepoSidebar
          repos={repos}
          selectedRepo={selectedRepo}
          onSelectRepo={(repo) => setSelectedRepoName(repo.fullName)}
          onOpenCreateRepo={() => setIsCreateRepoOpen(true)}
          isLoading={isSyncing}
        />

        <ActionDeck
          repo={selectedRepo}
          branches={branches}
          workspacePath={config.workspacePath}
          busyAction={busyAction}
          onQuickPush={handleQuickPush}
          onPull={handlePull}
          onStatus={handleStatus}
          onClone={handleClone}
          onSwitchBranch={handleSwitchBranch}
          onCreateBranch={handleCreateBranch}
        />

        <CommitTimeline
          repo={selectedRepo}
          commits={commits}
          isLoading={isLoadingDetails}
          busyAction={busyAction}
          onRevert={handleRevert}
        />
      </main>

      {/* Bottom Collapsible & Resizable Terminal */}
      <TerminalConsole logs={logs} onClear={() => setLogs([])} />

      {/* Onboarding / Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        initialConfig={config}
        canDismiss={Boolean(config.githubToken)}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveConfig}
      />

      {/* Create New GitHub Repository Modal */}
      <CreateRepoModal
        isOpen={isCreateRepoOpen}
        workspacePath={config.workspacePath}
        onClose={() => setIsCreateRepoOpen(false)}
        onCreate={handleCreateRepo}
      />
    </div>
  )
}
