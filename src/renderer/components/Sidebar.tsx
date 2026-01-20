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
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <aside className="w-64 bg-[#252526] border-r border-[#3c3c3c] flex flex-col">
      {/* macOS 트래픽 라이트 버튼 공간 */}
      <div className="h-10 bg-[#252526] drag-region" />

      {/* Header */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-[#3c3c3c]">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          기획 문서
        </span>
        <button
          onClick={() => setIsCreating(true)}
          className="p-1.5 hover:bg-[#3c3c3c] rounded transition-colors"
          title="새 문서"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* New file input */}
      {isCreating && (
        <div className="p-2 border-b border-[#3c3c3c]">
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (!newFileName.trim()) {
                setIsCreating(false)
              }
            }}
            placeholder="파일명.md"
            className="w-full px-2 py-1.5 bg-[#3c3c3c] border border-[#0e639c] rounded text-sm focus:outline-none focus:border-[#1177bb]"
            autoFocus
          />
        </div>
      )}

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-2">
        {files.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500 text-sm">
            아직 문서가 없습니다
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.path}
              className={`group px-4 py-2 cursor-pointer flex items-center justify-between hover:bg-[#2a2d2e] ${
                currentFile === file.path ? 'bg-[#37373d]' : ''
              }`}
              onClick={() => onFileSelect(file.path)}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm truncate">{file.name}</div>
                <div className="text-xs text-gray-500">{formatDate(file.modified)}</div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteFile(file.path)
                }}
                className="p-1 opacity-0 group-hover:opacity-100 hover:bg-[#3c3c3c] rounded transition-all"
                title="삭제"
              >
                <svg className="w-4 h-4 text-gray-500 hover:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-[#3c3c3c] text-xs text-gray-500">
        {files.length}개 문서
      </div>
    </aside>
  )
}

export default Sidebar
