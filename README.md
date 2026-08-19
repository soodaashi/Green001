# 🍵 Weekly Green Tea Latte — 주간 그린티라떼 아카이브

Next.js(App Router) + Tailwind CSS + Prisma(SQLite) + LLM API로 만든,
매주 마신 그린티라떼를 기록하고 인스타그램 콘텐츠 초안까지 뽑아주는 아카이브 웹앱입니다.
디자인은 `design.md`의 Oevra 스타일 가이드를 그대로 따릅니다.

## 과제 필수 조건 반영 현황

| 조건 | 반영 위치 |
|---|---|
| Oevra 스타일 100% 적용 (#778643, 15px/22.5px, 노섀도우) | `src/app/globals.css` 토큰, 전 컴포넌트 |
| 모든 LLM 호출 `gpt-5.6-luna` 고정 | `src/lib/llm.ts`의 `REQUIRED_MODEL` (env로 override 불가) |
| 실제 업로드 사진만 렌더링, AI 이미지 생성 없음 | `/api/upload`가 업로드 파일만 `public/uploads`에 저장·서빙. 코드 전체에 이미지 생성 API 호출 없음 |
| 미언급 필드는 null (임의 추측 금지) | `/api/parse-log`의 시스템 프롬프트 절대 규칙 |
| `/api/cron/weekly-summary` 자동화 엔드포인트 | `src/app/api/cron/weekly-summary/route.ts` |

> ⚠️ **`gpt-5.6-luna`는 실재하는 OpenAI(혹은 타 벤더) 모델명이 아닙니다.** 과제 스펙 문구를 그대로 코드에 고정 지정해두었지만, 실제 OpenAI API 키로 호출하면 `model not found` 오류가 납니다. 학교/과제에서 제공하는 OpenAI 호환 게이트웨이가 있다면 `OPENAI_BASE_URL`로 그 엔드포인트를 가리키세요.

## 주요 기능

- **빠른 입력 폼**: 사진 업로드(필수, 미리보기) + 날것의 텍스트를 적으면 `/api/parse-log`에서 LLM이
  `title / date / cafeName / location / price / option / tasteSummary / rawDiary / week`
  구조로 자동 파싱 → 확인/수정 후 저장. **텍스트에 언급되지 않은 카페명/위치/가격/옵션은 절대
  추측하지 않고 `null`로 반환**하도록 시스템 프롬프트에 명시.
- **메인 아카이브 갤러리(`/`)**: 사진 중심 매스너리 그리드. 카페명 태그, 날짜, 타이틀, 한줄
  맛평가, 클릭 시 "솔직한 일기" 토글. 주차/카페 필터.
- **`/weekly`**: 선택한 주차 기록 자동 집계 + LLM 기반 인스타 캡션(클립보드 복사) + 1:1
  카드뉴스 슬라이드 프리뷰. 한 번 생성한 리포트는 `WeeklyReport` 테이블에 캐시되어 페이지를
  다시 열어도 즉시 보여줍니다.
- **`/api/cron/weekly-summary`**: 외부 스케줄러(Vercel Cron, GitHub Actions cron 등)가 주기적으로
  호출하면 현재 ISO 주차(또는 `?week=` 지정 주차)의 결산을 자동 생성해 `WeeklyReport`에 저장합니다.

## 기술 스택

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4 — `design.md` Oevra 팔레트를 그대로 적용 (Eucalyptus `#778643`, Ink `#000000`,
  Graphite `#4e4e4e`, Mist `#c8c8c8`, 카드/이미지 15px·버튼 22.5px 라운딩, 그림자 없음)
- 데이터: **Prisma ORM + SQLite** (`@prisma/adapter-better-sqlite3` 드라이버 어댑터, Prisma 7)
  - `GreenTeaLog`: 그린티라떼 기록
  - `WeeklyReport`: 주차별 결산/인스타 초안 캐시
- 이미지 저장: 로컬 `public/uploads/` — 업로드된 실제 파일만 저장/서빙 (AI 이미지 생성 없음)
- LLM: `openai` SDK, 모델은 `gpt-5.6-luna`로 고정 (`src/lib/llm.ts`)

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

`postinstall`에서 `prisma generate`가 자동 실행됩니다.

### 2. DB 마이그레이션 (최초 1회, 이미 적용되어 있다면 생략 가능)

```bash
npx prisma migrate dev
```

프로젝트 루트에 `dev.db` SQLite 파일이 생성/갱신됩니다.

### 3. 환경 변수 설정

`.env.example`을 참고해 `.env.local`을 만들고 LLM API 키를 채워주세요.

```bash
cp .env.example .env.local
```

```
OPENAI_API_KEY=sk-...
# OPENAI_BASE_URL=https://your-gateway.example.com/v1   # 커스텀 게이트웨이 쓸 경우만
```

### 4. 개발 서버 실행

```bash
npm run dev
```

`http://localhost:3000` 접속.

## 프로젝트 구조

```
prisma/
  schema.prisma                  # GreenTeaLog, WeeklyReport 모델
  migrations/
src/
  app/
    page.tsx                     # 메인 갤러리
    weekly/page.tsx               # 주간 결산 & 인스타 콘텐츠 생성
    api/
      upload/route.ts            # 이미지 업로드 (public/uploads 저장, 실제 파일만)
      logs/route.ts              # 기록 목록 조회(GET) / 생성(POST)
      logs/[id]/route.ts         # 기록 삭제
      parse-log/route.ts         # LLM: 날것 텍스트 → 구조화 JSON (미언급 필드는 null)
      weekly-report/route.ts     # LLM: 주간 총평 + 카드뉴스 + 캡션 생성 (GET=캐시 조회, POST=생성)
      cron/weekly-summary/route.ts # 스케줄러용 자동 결산 엔드포인트
  components/
    QuickInputModal.tsx          # 사진 업로드 + AI 기록 모달
    GreenTeaCard.tsx / GalleryGrid.tsx / FilterBar.tsx
    CardNewsSlide.tsx            # 1:1 카드뉴스 슬라이드
    ui/                          # button, card, badge, input, modal 프리미티브 (Oevra 스타일)
  lib/
    prisma.ts                    # Prisma Client 싱글턴 (better-sqlite3 드라이버 어댑터)
    db.ts                        # GreenTeaLog CRUD (Prisma 기반)
    weeklyReport.ts              # 주간 리포트 생성/저장/조회 공용 로직
    llm.ts                       # OpenAI 클라이언트, gpt-5.6-luna 고정, JSON 파싱 유틸
    week.ts                      # ISO 주차(YYYY-Www) 계산
    types.ts                     # 공용 타입
```

## 자동화 예시: Vercel Cron

`vercel.json`에 아래처럼 등록하면 매주 월요일 09:00(UTC)에 자동으로 주간 결산이 생성됩니다.

```json
{
  "crons": [
    { "path": "/api/cron/weekly-summary", "schedule": "0 9 * * 1" }
  ]
}
```

`CRON_SECRET`을 설정했다면 Vercel Cron이 자동으로 붙이는 `Authorization` 헤더와 일치시켜야 합니다.

## 참고

- 사진 업로드는 필수이며, 8MB 이하의 jpg/png/webp/gif만 허용됩니다.
- `/api/parse-log`는 카페명/위치/가격/옵션을 텍스트에 명시적으로 언급된 경우에만 채우고, 그 외에는
  반드시 `null`을 반환하도록 프롬프트에 강제하고 있습니다(단, LLM 특성상 100% 보장은 아닙니다).
- 주차(`week`)는 LLM이 아니라 서버(`src/lib/week.ts`)에서 ISO 8601 기준으로 직접 계산해 일관성을
  보장합니다.
