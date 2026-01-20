import React, { useState, useEffect, useCallback } from 'react'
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

  const handleAppendToDocument = (text: string) => {
    setContent(prev => prev + '\n\n' + text)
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
    <div className="flex h-screen bg-[#1e1e1e]">
      {/* Sidebar */}
      <Sidebar
        files={files}
        currentFile={currentFile}
        onFileSelect={handleFileSelect}
        onCreateFile={handleCreateFile}
        onDeleteFile={handleDeleteFile}
      />

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* macOS 타이틀바 공간 + Header */}
        <header className="pt-10 bg-[#252526] border-b border-[#3c3c3c]">
          <div className="h-12 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-medium text-gray-300">
              {currentFile ? files.find(f => f.path === currentFile)?.name || 'Untitled' : 'Dev Planner'}
            </h1>
            {!isSaved && <span className="text-xs text-yellow-500">● 저장되지 않음</span>}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={!currentFile || isSaved}
              className="px-3 py-1.5 text-xs bg-[#0e639c] hover:bg-[#1177bb] disabled:bg-[#3c3c3c] disabled:text-gray-500 rounded transition-colors"
            >
              저장
            </button>
            <button
              onClick={() => setShowAIPanel(!showAIPanel)}
              disabled={!currentFile}
              className={`px-3 py-1.5 text-xs rounded transition-colors ${
                showAIPanel
                  ? 'bg-[#4ec9b0] text-black'
                  : 'bg-[#0e639c] hover:bg-[#1177bb] disabled:bg-[#3c3c3c] disabled:text-gray-500'
              }`}
            >
              AI 분석
            </button>
          </div>
          </div>
        </header>

        {/* Editor + AI Panel */}
        <div className="flex-1 flex overflow-hidden">
          <div className={`flex-1 ${showAIPanel ? 'w-1/2' : 'w-full'}`}>
            <Editor
              content={content}
              onChange={handleContentChange}
              disabled={!currentFile}
            />
          </div>

          {showAIPanel && currentFile && (
            <div className="w-1/2 border-l border-[#3c3c3c]">
              <AIPanel
                content={content}
                onAppendToDocument={handleAppendToDocument}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
