import { useState } from 'react'
import { RefreshCw, Settings, CheckCircle2, AlertCircle, Power, Cpu, Trash2, X } from 'lucide-react'
import GitPadLogo from './GitPadLogo'

export default function Header({
  user,
  isRefreshing,
  onRefresh,
  onOpenSettings,
  onQuit,
  activePorts = [],
  onKillPort,
}) {
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [showPortsPopover, setShowPortsPopover] = useState(false)
  const [killingPid, setKillingPid] = useState(null)

  const handleQuitClick = () => {
    if (!confirmQuit) {
      setConfirmQuit(true)
      setTimeout(() => setConfirmQuit(false), 3000)
      return
    }
    setConfirmQuit(false)
    onQuit()
  }

  const handleKill = async (pid) => {
    setKillingPid(pid)
    try {
      await onKillPort(pid)
    } finally {
      setKillingPid(null)
    }
  }

  return (
    <header className="h-14 shrink-0 border-b border-[#30363D] bg-[#161B22] px-4 flex items-center justify-between gap-4">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <GitPadLogo className="w-8 h-8 shrink-0" />
        <div className="flex items-baseline gap-2.5">
          <span className="text-lg font-semibold tracking-tight text-[#E6EDF3]">
            GitPad
          </span>
          <span className="hidden sm:inline-block text-xs text-[#8B949E] font-medium">
            Local Git &amp; GitHub Control Center
          </span>
        </div>
      </div>

      {/* Account & Actions */}
      <div className="flex items-center gap-2 relative">
        {/* Active Ports Rescue Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPortsPopover((prev) => !prev)}
            title="Inspect active local dev ports"
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-mono transition-colors ${
              activePorts.length > 0
                ? 'border-[#D29922]/50 bg-[#D29922]/10 text-[#D29922] hover:bg-[#D29922]/20'
                : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{activePorts.length} {activePorts.length === 1 ? 'Port' : 'Ports'}</span>
          </button>

          {/* Active Ports Popover */}
          {showPortsPopover && (
            <div className="absolute right-0 top-10 z-50 w-72 rounded-xl border border-[#30363D] bg-[#161B22] shadow-2xl p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#30363D] pb-2">
                <span className="font-semibold text-[#E6EDF3] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#D29922]" />
                  Active Dev Ports
                </span>
                <button
                  type="button"
                  onClick={() => setShowPortsPopover(false)}
                  className="text-[#8B949E] hover:text-[#E6EDF3]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {activePorts.length === 0 ? (
                <div className="py-4 text-center text-[#8B949E]">
                  No active dev ports detected.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {activePorts.map((item) => (
                    <div
                      key={`${item.port}-${item.pid}`}
                      className="flex items-center justify-between rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#3FB950]">:{item.port}</span>
                        <span className="ml-2 text-[#8B949E]">({item.processName})</span>
                        <div className="text-[10px] text-[#8B949E] font-mono">PID: {item.pid}</div>
                      </div>
                      <button
                        type="button"
                        disabled={killingPid === item.pid}
                        onClick={() => handleKill(item.pid)}
                        className="inline-flex items-center gap-1 rounded bg-[#F85149]/15 border border-[#F85149]/40 hover:bg-[#F85149] hover:text-white text-[#F85149] px-2 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Kill</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {user ? (
          <a
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
            title={`Signed in as @${user.login}`}
            className="flex items-center gap-2.5 rounded-full border border-[#30363D] bg-[#0D1117] pl-1.5 pr-3 py-1 hover:border-[#8B949E]/60 transition-colors"
          >
            <img
              src={user.avatar_url}
              alt={user.login}
              className="w-6 h-6 rounded-full object-cover ring-1 ring-[#30363D]"
            />
            <span className="text-xs font-medium text-[#E6EDF3] max-w-[130px] truncate">
              @{user.login}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#238636]/20 border border-[#238636]/50 px-2 py-0.5 text-[11px] font-medium text-[#3FB950]">
              <CheckCircle2 className="w-3 h-3" />
              Connected
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-2 rounded-full border border-[#D29922]/50 bg-[#D29922]/10 px-3 py-1.5 text-xs font-medium text-[#D29922] hover:bg-[#D29922]/20 transition-colors"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Not Connected</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh repositories"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs font-medium text-[#E6EDF3] hover:bg-[#1C2128] hover:border-[#8B949E]/50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#8B949E] ${isRefreshing ? 'animate-spin text-[#2F81F7]' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings & Authentication"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs font-medium text-[#E6EDF3] hover:bg-[#1C2128] hover:border-[#8B949E]/50 transition-colors"
        >
          <Settings className="w-3.5 h-3.5 text-[#8B949E]" />
          <span className="hidden sm:inline">Settings</span>
        </button>

        <button
          type="button"
          onClick={handleQuitClick}
          title="Stop GitPad background server"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            confirmQuit
              ? 'border-[#F85149] bg-[#F85149]/20 text-[#F85149]'
              : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#F85149] hover:border-[#F85149]/50'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{confirmQuit ? 'Confirm Quit?' : 'Quit'}</span>
        </button>
      </div>
    </header>
  )
}
