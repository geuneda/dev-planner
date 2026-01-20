import { useState } from 'react'

interface FileInfo {
  name: string
  path: string
  modified: Date
}

interface SidebarProps {
  files: FileInfo[]
  currentFile: string | null
  onFileSelect: (path: string) => void
  onCreateFile: (name: string) => void
  onDeleteFile: (path: string) => void
}

function Sidebar({ files, currentFile, onFileSelect, onCreateFile, onDeleteFile }: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [newFileName, setNewFileName] = useState('')

  const handleCreate = () => {
    if (newFileName.trim()) {
      onCreateFile(newFileName.trim())
      setNewFileName('')
      setIsCreating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreate()
    } else if (e.key === 'Escape') {
      setIsCreating(false)
      setNewFileName('')
    }
  }

  const formatDate = (date: Date) => {
    const d = new Date(date)
    return d.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <aside className="w-72 bg-zinc-900 border-r border-zinc-800 flex flex-col shadow-xl z-20">
      {/* macOS Traffic Lights Placeholder */}
      <div className="h-8 bg-zinc-900 drag-region shrink-0" />

      {/* Header */}
      <div className="pr-4 py-3 flex items-center justify-between group border-b border-zinc-800/50" style={{ paddingLeft: '88px' }}>
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
          Documents
        </span>
        <button
          onClick={() => setIsCreating(true)}
          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-all duration-200"
          title="새 문서 만들기"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* New file input */}
      {isCreating && (
        <div className="px-3 py-1">
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50 rounded-lg border border-indigo-500/50">
            <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => !newFileName.trim() && setIsCreating(false)}
              placeholder="filename.md"
              className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* File list */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {files.length === 0 && !isCreating ? (
          <div className="flex flex-col items-center justify-center h-40 text-zinc-600">
             <svg className="w-8 h-8 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
             </svg>
            <p className="text-xs">문서가 없습니다</p>
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.path}
              className={`group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 border border-transparent ${
                currentFile === file.path
                  ? 'bg-zinc-800 text-white border-zinc-700/50 shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
              }`}
              onClick={() => onFileSelect(file.path)}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <svg
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    currentFile === file.path ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium truncate leading-none mb-1">{file.name}</span>
                  <span className="text-[10px] text-zinc-600 truncate group-hover:text-zinc-500">
                    {formatDate(file.modified)}
                  </span>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteFile(file.path)
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-700 rounded-md transition-all duration-200"
                title="삭제"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 text-[11px] font-medium text-zinc-600 flex justify-between items-center bg-zinc-900/50">
        <span>Dev Planner</span>
        <span>v1.0</span>
      </div>
    </aside>
  )
}

export default Sidebar
