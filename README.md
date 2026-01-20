# Dev Planner

로컬 LLM(Ollama + GLM-4.7-Flash)을 활용하여 개발 기획 시 부족한 부분을 자동으로 질문하고 보완해주는 데스크톱 메모 앱

## 주요 기능

- **마크다운 에디터**: Monaco Editor 기반의 마크다운 문서 작성/편집
- **파일 관리**: 기획 문서 생성, 저장, 삭제
- **AI 기획 분석**: LLM이 기획 문서를 분석하여 빠진 부분을 질문으로 제시
- **답변 자동 추가**: 질문에 대한 답변을 문서에 자동으로 반영

## 기술 스택

- **프레임워크**: Electron + React
- **언어**: TypeScript
- **에디터**: Monaco Editor
- **스타일링**: Tailwind CSS
- **LLM**: Ollama API (localhost:11434)

## 사전 요구사항

1. [Ollama](https://ollama.ai) 설치
2. GLM-4.7-Flash 모델 다운로드:
   ```bash
   ollama pull glm4:latest
   ```

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 모드 실행
npm run dev

# 프로덕션 빌드
npm run build

# 배포용 패키지 생성
npm run dist
```

## 사용 방법

1. 앱 실행 후 왼쪽 사이드바에서 "+" 버튼을 클릭하여 새 기획 문서 생성
2. 마크다운으로 기획 문서 작성
3. "AI 분석" 버튼 클릭하여 기획 검토 시작
4. LLM이 제시하는 질문 목록 확인
5. 각 질문에 직접 답변하거나 "AI 답변 생성" 사용
6. "문서에 추가" 버튼으로 답변을 기획 문서에 반영

## 프로젝트 구조

```
dev-planner/
├── src/
│   ├── main/           # Electron main process
│   │   └── index.ts
│   ├── renderer/       # React app
│   │   ├── components/
│   │   │   ├── Editor.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── AIPanel.tsx
│   │   ├── hooks/
│   │   │   └── useOllama.ts
│   │   ├── App.tsx
│   │   └── index.tsx
│   └── preload/
│       └── index.ts
├── plans/              # 기획 문서 저장 폴더
└── package.json
```

## 단축키

- `Cmd/Ctrl + S`: 저장

## 라이선스

MIT
