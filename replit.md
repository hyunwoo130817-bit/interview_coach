# 면접 코치 (Interview Coach)

## Overview

Korean high school entrance interview coach app for students preparing for 과학고, 자사고, 외고·국제고 interviews. Built as a pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifact: `interview-coach`, path: `/`)
- **API framework**: Express 5 (artifact: `api-server`, port: 8080)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: OpenAI via Replit AI integration (gpt-5.2, TTS with onyx voice)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- **Build**: esbuild

## Key Features

1. **학교 유형 선택** — 과학고, 자사고, 외고·국제고
2. **무작위 면접 모드 배정** — 압박 면접 / 유한 면접 (드라마틱 공개 애니메이션)
3. **자기소개서 업로드** — AI가 자소서를 분석해 개인화 질문 생성
4. **카메라/마이크 연결** — getUserMedia + Web Speech API (한국어 인식)
5. **AI 음성 질문** — OpenAI TTS (onyx voice), Web Audio API 재생
6. **꼬리질문 (follow-up)** — SSE 스트리밍, 압박/유한 면접 스타일별 다른 톤
7. **상세 피드백** — 질문별 채점 + 종합 평가 (SSE 스트리밍)

## Architecture

```
artifacts/
  api-server/        — Express API (port 8080)
    src/
      routes/
        sessions.ts  — Session CRUD, start, upload-doc, TTS, feedback SSE
        questions.ts — Answer save, followup SSE, question bank
      lib/
        questionBank.ts — 94 questions across 4 school types
  interview-coach/   — React+Vite frontend (path: /)
    src/
      pages/
        dashboard.tsx  — Dashboard with stats
        setup.tsx      — 3-step setup flow
        session.tsx    — Live interview page
        results.tsx    — Results + SSE feedback
      hooks/
        use-speech-recognition.ts — Web Speech API wrapper

lib/
  api-spec/openapi.yaml  — OpenAPI spec (source of truth)
  api-client-react/      — Generated React Query hooks
  api-zod/               — Generated Zod schemas
  db/src/schema/         — Drizzle schema (sessions, question_bank, session_questions, answers)
```

## DB Schema

- `sessions` — interview sessions (school type, mode, status, feedback, score)
- `question_bank` — 94 seeded questions (과학고: 25, 자사고: 25, 외고·국제고: 24, 공통: 20)
- `session_questions` — questions picked for each session (10 per session + personalized)
- `answers` — transcriptions, individual feedback, scores

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
