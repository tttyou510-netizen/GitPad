import { useEffect, useRef, useState } from 'react'
import { Terminal, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'

const DEFAULT_HEIGHT = 176
const MIN_HEIGHT = 96

export default function TerminalConsole({ logs, onClear }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [height, setHeight] = useState(DEFAULT_HEIGHT)
  const [isResizing, setIsResizing] = useState(false)

  const scrollRef = useRef(null)
  const dragStartRef = useRef({ startY: 0, startHeight: DEFAULT_HEIGHT })

  useEffect(() => {
    if (!isCollapsed && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs, isCollapsed])

  useEffect(() => {
    if (!isResizing) return

    const handlePointerMove = (e) => {
      const deltaY = dragStartRef.current.startY - e.clientY
      const maxHeight = Math.max(240, Math.floor(window.innerHeight * 0.72))
      const nextHeight = Math.min(
        maxHeight,
        Math.max(MIN_HEIGHT, dragStartRef.current.startHeight + deltaY)
      )
      setHeight(nextHeight)
    }

    const handlePointerUp = () => {
      setIsResizing(false)
    }

    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'ns-resize'

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)

    return () => {
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isResizing])

  const handleResizeStart = (e) => {
    e.preventDefault()
    const startingHeight = isCollapsed ? MIN_HEIGHT : height
    if (isCollapsed) {
      setIsCollapsed(false)
      setHeight(MIN_HEIGHT)
    }
    dragStartRef.current = {
      startY: e.clientY,
      startHeight: startingHeight,
    }
    setIsResizing(true)
  }

  return (
    <section className="shrink-0 bg-[#010409] select-none sm:select-auto">
      {/* Draggable Top Resize Handle */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Drag to resize terminal height"
        onPointerDown={handleResizeStart}
        onDoubleClick={() => {
          setIsCollapsed(false)
          setHeight(DEFAULT_HEIGHT)
        }}
        title="Drag up or down to resize (double-click to reset)"
        className={`group h-2 w-full cursor-ns-resize flex items-center justify-center border-t transition-colors ${
          isResizing
            ? 'border-[#2F81F7] bg-[#2F81F7]/20'
            : 'border-[#30363D] bg-[#161B22] hover:border-[#2F81F7]/80 hover:bg-[#2F81F7]/10'
        }`}
      >
        <span
          className={`h-0.5 w-10 rounded-full transition-colors ${
            isResizing
              ? 'bg-[#2F81F7]'
              : 'bg-[#30363D] group-hover:bg-[#2F81F7]'
          }`}
        />
      </div>

      {/* Terminal Title Bar */}
      <div className="h-9 px-4 border-b border-[#30363D]/80 bg-[#161B22] flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          className="flex items-center gap-2 text-xs font-medium text-[#E6EDF3] hover:text-[#2F81F7] transition-colors"
        >
          <Terminal className="w-3.5 h-3.5 text-[#8B949E]" />
          <span>Terminal Output</span>
          <span className="rounded-full bg-[#0D1117] border border-[#30363D] px-2 py-0.5 text-[10px] font-mono text-[#8B949E]">
            {logs.length}
          </span>
          {isCollapsed ? (
            <ChevronUp className="w-3.5 h-3.5 text-[#8B949E]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[#8B949E]" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#0D1117] disabled:opacity-40 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      {!isCollapsed && (
        <div
          ref={scrollRef}
          style={{ height: `${height}px` }}
          className="overflow-y-auto px-4 py-3 font-mono text-xs space-y-3 bg-[#010409]"
        >
          {logs.length === 0 ? (
            <div className="text-[#8B949E]">
              <span className="text-[#3FB950]">$</span> Ready. Run a Git operation to inspect live stdout/stderr here.
            </div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-[#8B949E]">[{entry.timestamp}]</span>
                  <span className="text-[#2F81F7]">$ {entry.command}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[10px] font-semibold ${
                      entry.success
                        ? 'bg-[#238636]/20 text-[#3FB950]'
                        : 'bg-[#F85149]/20 text-[#F85149]'
                    }`}
                  >
                    {entry.success ? 'OK' : 'ERROR'}
                  </span>
                </div>
                <pre
                  className={`whitespace-pre-wrap break-words pl-3 border-l-2 leading-relaxed ${
                    entry.success
                      ? 'border-[#238636] text-[#E6EDF3]/90'
                      : 'border-[#F85149] text-[#F85149]'
                  }`}
                >
                  {entry.output}
                </pre>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  )
}
