import { useState, useEffect, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import Editor from './components/Editor'
import AIPanel from './components/AIPanel'

interface FileInfo {
  name: string
  path: string
  modified: Date
}

function App() {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [isSaved, setIsSaved] = useState(true)
  const [showAIPanel, setShowAIPanel] = useState(false)
  const [triggerAnalysis, setTriggerAnalysis] = useState(false)

  const loadFiles = useCallback(async () => {
    const fileList = await window.electronAPI.listFiles()
    setFiles(fileList)
  }, [])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  const handleFileSelect = async (filePath: string) => {
    if (!isSaved && currentFile) {
      const confirm = window.confirm('저장하지 않은 변경사항이 있습니다. 계속하시겠습니까?')
      if (!confirm) return
    }

    const fileContent = await window.electronAPI.readFile(filePath)
    if (fileContent !== null) {
      setCurrentFile(filePath)
      setContent(fileContent)
      setIsSaved(true)
    }
  }

  const handleContentChange = (newContent: string | undefined) => {
    if (newContent !== undefined) {
      setContent(newContent)
      setIsSaved(false)
    }
  }

  const handleSave = async () => {
    if (currentFile) {
      const success = await window.electronAPI.writeFile(currentFile, content)
      if (success) {
        setIsSaved(true)
        loadFiles()
      }
    }
  }

  const handleCreateFile = async (fileName: string) => {
    const result = await window.electronAPI.createFile(fileName)
    if (result.success && result.path) {
      await loadFiles()
      setCurrentFile(result.path)
      setContent(result.content || '')
      setIsSaved(true)
    } else if (result.error) {
      alert(result.error)
    }
  }

  const handleDeleteFile = async (filePath: string) => {
    const deleted = await window.electronAPI.deleteFile(filePath)
    if (deleted) {
      await loadFiles()
      if (currentFile === filePath) {
        setCurrentFile(null)
        setContent('')
        setIsSaved(true)
      }
    }
  }

  const handleUpdateDocument = (newContent: string) => {
    setContent(newContent)
    setIsSaved(false)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentFile, content])

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Sidebar */}
      <Sidebar
        files={files}
        currentFile={currentFile}
        onFileSelect={handleFileSelect}
        onCreateFile={handleCreateFile}
        onDeleteFile={handleDeleteFile}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-950">
        {/* Header */}
        <header className="h-14 mt-6 pl-4 flex items-center justify-between border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-sm z-10 drag-region" style={{ paddingRight: '60px' }}>

          {/* Left - Status */}
          <div className="w-1/3 flex items-center gap-2">
            {!isSaved && currentFile && (
              <span className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 text-[10px] font-medium border border-orange-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                Unsaved
              </span>
            )}
          </div>

          {/* Center Title */}
          <div className="w-1/3 flex justify-center">
            <h1 className="text-sm font-semibold text-zinc-200 truncate opacity-90">
              {currentFile
                ? files.find(f => f.path === currentFile)?.name || 'Untitled'
                : <span className="text-zinc-600">Dev Planner</span>}
            </h1>
          </div>

          {/* Right Actions */}
          <div className="w-1/3 flex items-center justify-end gap-2">
            <button
              onClick={handleSave}
              disabled={!currentFile || isSaved}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                !currentFile || isSaved
                  ? 'text-zinc-600 bg-transparent'
                  : 'text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              <span>저장</span>
            </button>

            <div className="h-4 w-px bg-zinc-800 mx-1"></div>

            <button
              onClick={() => {
                if (!showAIPanel) {
                  setShowAIPanel(true)
                  setTriggerAnalysis(true)
                } else {
                  setShowAIPanel(false)
                }
              }}
              disabled={!currentFile}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 border ${
                showAIPanel
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>AI 분석</span>
            </button>
          </div>
        </header>

        {/* Editor + AI Panel Container */}
        <div className="flex-1 flex overflow-hidden relative">
          <div className={`flex-1 transition-all duration-300 ease-in-out ${showAIPanel ? 'mr-0' : ''}`}>
            <Editor
              content={content}
              onChange={handleContentChange}
              disabled={!currentFile}
            />
          </div>

          {/* AI Panel */}
          {showAIPanel && currentFile && (
            <div className="w-[400px] border-l border-zinc-800 bg-zinc-900 shadow-2xl z-20">
              <AIPanel
                content={content}
                onUpdateDocument={handleUpdateDocument}
                triggerAnalysis={triggerAnalysis}
                onAnalysisTriggered={() => setTriggerAnalysis(false)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
