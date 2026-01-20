import { useState, useCallback } from 'react'

const OLLAMA_API_URL = 'http://localhost:11434/api/generate'
const MODEL_NAME = 'glm4.7-flash'

export interface Question {
  category: string
  question: string
  answer?: string
}

export interface AnalysisResult {
  questions: Question[]
}

const ANALYSIS_PROMPT = `당신은 개발 기획 검토 전문가입니다.
아래 기획 문서를 분석하고, 실제 구현 시 필요하지만 빠진 내용을 질문 형태로 나열해주세요.

분석 관점:
1. 기능 명세: 입력/출력이 명확한가?
2. 엣지 케이스: 예외 상황 처리가 정의되어 있는가?
3. 기술 스택: 구현에 필요한 기술이 명시되어 있는가?
4. 우선순위: 구현 순서가 정해져 있는가?
5. 데이터 모델: 필요한 데이터 구조가 정의되어 있는가?

[기획 문서]
{DOCUMENT}

빠진 부분을 JSON 형식으로 응답해주세요. 반드시 아래 형식을 따르세요:
{"questions": [{"category": "카테고리명", "question": "질문내용"}, ...]}

JSON만 응답하고 다른 텍스트는 포함하지 마세요.`

export function useOllama() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const analyzeDocument = useCallback(async (content: string): Promise<AnalysisResult | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const prompt = ANALYSIS_PROMPT.replace('{DOCUMENT}', content)

      const response = await fetch(OLLAMA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 2048,
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`Ollama API 오류: ${response.status}`)
      }

      const data = await response.json()
      const responseText = data.response || ''

      // JSON 파싱 시도
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return parsed as AnalysisResult
      }

      throw new Error('LLM 응답에서 JSON을 찾을 수 없습니다.')
    } catch (err) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const generateAnswer = useCallback(async (question: string, context: string): Promise<string | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const prompt = `다음 기획 문서의 맥락에서 아래 질문에 대한 답변을 작성해주세요.
간결하고 명확하게 답변해주세요.

[기획 문서]
${context}

[질문]
${question}

[답변]`

      const response = await fetch(OLLAMA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 1024,
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`Ollama API 오류: ${response.status}`)
      }

      const data = await response.json()
      return data.response || null
    } catch (err) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const checkConnection = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('http://localhost:11434/api/tags')
      return response.ok
    } catch {
      return false
    }
  }, [])

  return {
    analyzeDocument,
    generateAnswer,
    checkConnection,
    isLoading,
    error,
  }
}
