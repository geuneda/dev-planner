import MonacoEditor from '@monaco-editor/react'

interface EditorProps {
  content: string
  onChange: (value: string | undefined) => void
  disabled?: boolean
}

function Editor({ content, onChange, disabled }: EditorProps) {
  if (disabled) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1e1e1e] text-gray-500">
        <div className="text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-600"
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
          <p className="text-lg">문서를 선택하거나 새로 만드세요</p>
          <p className="text-sm mt-2 text-gray-600">왼쪽 사이드바에서 파일을 선택하세요</p>
        </div>
      </div>
    )
  }

  return (
    <MonacoEditor
      height="100%"
      defaultLanguage="markdown"
      theme="vs-dark"
      value={content}
      onChange={onChange}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineHeight: 24,
        wordWrap: 'on',
        padding: { top: 16, bottom: 16 },
        scrollBeyondLastLine: false,
        renderLineHighlight: 'line',
        cursorBlinking: 'smooth',
        smoothScrolling: true,
        tabSize: 2,
        automaticLayout: true,
      }}
    />
  )
}

export default Editor
