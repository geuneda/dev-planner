import { useState, useCallback } from 'react'

const OLLAMA_API_URL = 'http://localhost:11434/api/generate'
const MODEL_NAME = 'glm-4.7-flash'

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

      // JSON 파싱 시도 (여러 방법으로)
      try {
        // 1. 전체 응답이 JSON인 경우
        const parsed = JSON.parse(responseText)
        if (parsed.questions) return parsed as AnalysisResult
      } catch {
        // 2. JSON 부분만 추출 시도
        const jsonMatch = responseText.match(/\{[\s\S]*?"questions"[\s\S]*?\[[\s\S]*?\][\s\S]*?\}/)
        if (jsonMatch) {
          try {
            // JSON 문자열 정리 (줄바꿈, 불필요한 공백 제거)
            let jsonStr = jsonMatch[0]
              .replace(/\n/g, ' ')
              .replace(/\r/g, '')
              .replace(/,\s*]/g, ']')  // trailing comma 제거
              .replace(/,\s*}/g, '}')  // trailing comma 제거

            const parsed = JSON.parse(jsonStr)
            if (parsed.questions) return parsed as AnalysisResult
          } catch (e) {
            console.error('JSON 파싱 실패:', e, jsonMatch[0])
          }
        }
      }

      // 3. 수동으로 질문 추출 시도
      const questions: Question[] = []
      const questionMatches = responseText.matchAll(/"question"\s*:\s*"([^"]+)"/g)
      const categoryMatches = responseText.matchAll(/"category"\s*:\s*"([^"]+)"/g)

      const questionArr = [...questionMatches].map(m => m[1])
      const categoryArr = [...categoryMatches].map(m => m[1])

      for (let i = 0; i < questionArr.length; i++) {
        questions.push({
          category: categoryArr[i] || '기타',
          question: questionArr[i]
        })
      }

      if (questions.length > 0) {
        return { questions }
      }

      throw new Error('LLM 응답에서 질문을 추출할 수 없습니다.')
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

  // 답변을 바탕으로 문서를 구체화
  const refineDocument = useCallback(async (
    document: string,
    question: string,
    answer: string
  ): Promise<string | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const prompt = `당신은 기획 문서 작성 전문가입니다.
아래 기획 문서에 질문에 대한 답변 내용을 자연스럽게 통합해주세요.
Q&A 형식으로 추가하지 말고, 해당 내용을 문서의 적절한 섹션에 자연스럽게 녹여서 작성해주세요.
만약 적절한 섹션이 없다면 새로운 섹션을 만들어주세요.

[현재 기획 문서]
${document}

[보완해야 할 질문]
${question}

[답변 내용]
${answer}

위 답변을 반영하여 개선된 전체 기획 문서를 마크다운 형식으로 작성해주세요.
문서 전체를 출력하되, 답변 내용이 자연스럽게 통합되어야 합니다.`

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
            num_predict: 4096,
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

  return {
    analyzeDocument,
    generateAnswer,
    refineDocument,
    checkConnection,
    isLoading,
    error,
  }
}
