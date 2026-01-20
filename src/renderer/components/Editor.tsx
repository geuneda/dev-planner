import MonacoEditor from '@monaco-editor/react'

interface EditorProps {
  content: string
  onChange: (value: string | undefined) => void
  disabled?: boolean
}

function Editor({ content, onChange, disabled }: EditorProps) {
  if (disabled) {
    return (
      <div className="h-full flex items-center justify-center bg-zinc-950">
        <div className="text-center max-w-md mx-auto px-8">
          {/* Illustration */}
          <div className="relative mb-8">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-3xl flex items-center justify-center border border-zinc-800">
              <svg
                className="w-12 h-12 text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            {/* Decorative dots */}
            <div className="absolute top-0 right-1/4 w-2 h-2 bg-indigo-500/30 rounded-full"></div>
            <div className="absolute bottom-2 left-1/4 w-3 h-3 bg-purple-500/20 rounded-full"></div>
          </div>

          {/* Text */}
          <h2 className="text-xl font-semibold text-zinc-200 mb-3">
            문서를 선택하거나 새로 만드세요
          </h2>
          <p className="text-sm text-zinc-500 leading-relaxed">
            왼쪽 사이드바에서 기존 문서를 선택하거나
            <br />
            <span className="text-zinc-400">+</span> 버튼을 눌러 새 기획 문서를 만들어보세요
          </p>

          {/* Keyboard shortcut hint */}
          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-zinc-900/50 rounded-lg border border-zinc-800/50">
            <span className="text-[11px] text-zinc-600">팁:</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-800 text-zinc-400 rounded">⌘</kbd>
            <span className="text-[10px] text-zinc-600">+</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-800 text-zinc-400 rounded">S</kbd>
            <span className="text-[11px] text-zinc-600">로 저장</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full bg-zinc-950">
      <MonacoEditor
        height="100%"
        defaultLanguage="markdown"
        theme="vs-dark"
        value={content}
        onChange={onChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 26,
          wordWrap: 'on',
          padding: { top: 24, bottom: 24 },
          scrollBeyondLastLine: false,
          renderLineHighlight: 'none',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          tabSize: 2,
          automaticLayout: true,
          fontFamily: "'SF Mono', 'Fira Code', 'Monaco', monospace",
          fontLigatures: true,
          lineNumbers: 'off',
          folding: false,
          glyphMargin: false,
          lineDecorationsWidth: 24,
          lineNumbersMinChars: 0,
          renderWhitespace: 'none',
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          scrollbar: {
            vertical: 'auto',
            horizontal: 'hidden',
            verticalScrollbarSize: 8,
          },
        }}
      />
    </div>
  )
}

export default Editor
