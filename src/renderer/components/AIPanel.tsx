import { useState, useEffect } from 'react'
import { useOllama, Question } from '../hooks/useOllama'

interface AIPanelProps {
  content: string
  onUpdateDocument: (text: string) => void
  triggerAnalysis?: boolean
  onAnalysisTriggered?: () => void
}

function AIPanel({ content, onUpdateDocument, triggerAnalysis, onAnalysisTriggered }: AIPanelProps) {
  const { analyzeDocument, generateAnswer, refineDocument, checkConnection, isLoading, error } = useOllama()
  const [questions, setQuestions] = useState<Question[]>([])
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null)
  const [customAnswer, setCustomAnswer] = useState<{ [key: number]: string }>({})
  const [hasTriggered, setHasTriggered] = useState(false)
  const [processingIndex, setProcessingIndex] = useState<number | null>(null)

  useEffect(() => {
    checkConnection().then(setIsConnected)
  }, [checkConnection])

  // 자동 분석 트리거
  useEffect(() => {
    if (triggerAnalysis && isConnected && !isLoading && !hasTriggered) {
      setHasTriggered(true)
      handleAnalyze()
      onAnalysisTriggered?.()
    }
  }, [triggerAnalysis, isConnected, isLoading, hasTriggered])

  const handleAnalyze = async () => {
    const result = await analyzeDocument(content)
    if (result) {
      setQuestions(result.questions)
      setExpandedQuestion(null)
      setCustomAnswer({})
    }
  }

  const handleAIAnswer = async (index: number, question: string) => {
    setProcessingIndex(index)
    const answer = await generateAnswer(question, content)
    if (answer) {
      setQuestions(prev =>
        prev.map((q, i) => (i === index ? { ...q, answer } : q))
      )
    }
    setProcessingIndex(null)
  }

  // 답변을 문서에 반영 (문서 구체화)
  const handleRefineDocument = async (question: Question, index: number) => {
    const answer = question.answer || customAnswer[index]
    if (!answer) {
      alert('먼저 답변을 입력하거나 AI로 생성해주세요.')
      return
    }

    setProcessingIndex(index)
    const refinedDoc = await refineDocument(content, question.question, answer)
    if (refinedDoc) {
      onUpdateDocument(refinedDoc)
      // 처리된 질문 제거
      setQuestions(prev => prev.filter((_, i) => i !== index))
      setExpandedQuestion(null)
    }
    setProcessingIndex(null)
  }

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      '기능 명세': 'bg-blue-500',
      '엣지 케이스': 'bg-yellow-500',
      '기술 스택': 'bg-purple-500',
      '우선순위': 'bg-green-500',
      '데이터 모델': 'bg-orange-500',
    }
    return colors[category] || 'bg-gray-500'
  }

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-zinc-200">AI 기획 분석</h2>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected === null
                  ? 'bg-zinc-500'
                  : isConnected
                  ? 'bg-emerald-500'
                  : 'bg-red-500'
              }`}
            />
            <span className="text-xs text-zinc-500">
              {isConnected === null ? '확인 중...' : isConnected ? 'Ollama 연결됨' : 'Ollama 연결 실패'}
            </span>
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={isLoading || !isConnected}
          className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isLoading && processingIndex === null ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              분석 중...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              기획 문서 분석하기
            </>
          )}
        </button>

        {error && (
          <div className="mt-2 p-2 bg-red-900/30 border border-red-700 rounded text-xs text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Questions List */}
      <div className="flex-1 overflow-y-auto p-4">
        {questions.length === 0 ? (
          <div className="text-center text-zinc-500 mt-8">
            <svg className="w-12 h-12 mx-auto mb-3 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">위 버튼을 클릭하여</p>
            <p className="text-sm">기획 문서를 분석하세요</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs text-zinc-500 mb-4">
              {questions.length}개의 보완 필요 사항을 발견했습니다
            </div>
            {questions.map((q, index) => (
              <div key={index} className="bg-zinc-800/50 rounded-lg overflow-hidden border border-zinc-700/50">
                <button
                  onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                  className="w-full p-3 text-left flex items-start gap-3 hover:bg-zinc-800 transition-colors"
                >
                  <span className={`px-2 py-0.5 text-xs font-medium rounded ${getCategoryColor(q.category)} text-white shrink-0`}>
                    {q.category}
                  </span>
                  <span className="text-sm flex-1 text-zinc-300">{q.question}</span>
                  <svg className={`w-4 h-4 shrink-0 transition-transform text-zinc-500 ${expandedQuestion === index ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {expandedQuestion === index && (
                  <div className="p-3 border-t border-zinc-700/50 bg-zinc-900/50">
                    {q.answer ? (
                      <div className="mb-3">
                        <div className="text-xs text-zinc-500 mb-1">AI 제안 답변:</div>
                        <div className="text-sm text-zinc-300 whitespace-pre-wrap bg-zinc-800/50 p-2 rounded">{q.answer}</div>
                      </div>
                    ) : (
                      <div className="mb-3">
                        <textarea
                          value={customAnswer[index] || ''}
                          onChange={(e) => setCustomAnswer((prev) => ({ ...prev, [index]: e.target.value }))}
                          placeholder="답변을 입력하세요..."
                          className="w-full p-2 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-200 resize-none focus:outline-none focus:border-indigo-500"
                          rows={3}
                        />
                      </div>
                    )}

                    <div className="flex gap-2">
                      {!q.answer && (
                        <button
                          onClick={() => handleAIAnswer(index, q.question)}
                          disabled={isLoading}
                          className="flex-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-xs rounded transition-colors"
                        >
                          {processingIndex === index ? '생성 중...' : 'AI 답변 생성'}
                        </button>
                      )}
                      <button
                        onClick={() => handleRefineDocument(q, index)}
                        disabled={isLoading || (!q.answer && !customAnswer[index])}
                        className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-xs rounded transition-colors"
                      >
                        {processingIndex === index ? '반영 중...' : '문서에 반영'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800 text-xs text-zinc-600">
        Powered by Ollama + GLM-4.7-Flash
      </div>
    </div>
  )
}

export default AIPanel
