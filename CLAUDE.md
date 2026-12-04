# MyCryptoDiary

가상 1,000만원으로 시작하는 **모의투자 거래소** 서비스(표시명 SeedRun, 2026-12-01 CoinPilot에서 바꿈. 이름은 `src/shared/config`의 `APP_NAME` 한 곳에 있다). 취업 포트폴리오용.

2026-11-17부터 `feat/coinpilot-rebuild` 브랜치에서 이전 구현을 지우고 처음부터 다시 만든다. 이전 코드는 태그 `archive/pre-rebuild-2026-11-13`과 `main`에 있고 참고 자료로만 쓴다. 이번 범위는 로그인, 대시보드, 거래소, 내 자산, 랭킹의 5개 화면과 시장가 매수와 매도다. 지정가와 매매일기, 호가창은 이번 범위가 아니다.

로그인 없이 보는 범위 (2026-11-17 홍 결정): 거래소와 랭킹은 로그인 없이 보인다. 대시보드와 내 자산, 주문(매수와 매도)에만 로그인이 필요하다. 첫 화면은 거래소다. 면접관이 가입 없이 실시간 시세와 차트를 바로 보게 하려는 것이다. 그래서 공통 화면 틀은 로그인 여부와 관계없이 보이고, 인증 판단은 틀 전체가 아니라 계정이 필요한 화면과 동작에서 한다.

핵심 규칙: 랭킹은 자산 총액이 아니라 **수익률** = (평가액 − 총투입원금) / 총투입원금.
광고 시청으로 받은 가상 원화는 `totalDeposited`에 가산해서 충전해도 수익률이 오르지 않게 한다.
**현금화·유저간 양도 기능은 절대 넣지 않는다** (광고 보상형 정책 위반).

## AI 협업 원칙

이 저장소는 React, TypeScript, Feature-Sliced Design을 빈 `src/`에서 직접 만들며 익히려고 시작했다. 그래서 AI 에이전트의 역할을 코드 작성이 아니라 설명과 리뷰로 정해 두었다.

- 명시적으로 "네가 해줘"라고 하지 않는 한 **`src/` 코드를 직접 수정하지 않는다.** 코드는 작성자가 직접 친다.
- 순서: 개념 설명, 요구사항과 힌트, 작성자의 구현, 함께 검증. 막히면 힌트를 하나 더 준다.
- 완성 코드를 먼저 주지 않는다. UI는 박스 구조(ASCII)부터, 그다음 크기와 여백과 정렬을 어느 요소가 책임지는지, 마지막에 수치.
- git 작업(브랜치, 커밋, push, PR)은 에이전트가 맡는다. 머지는 작성자 확인 뒤에 한다.

### 이 구현에서 익히려는 것

- React와 TypeScript, FSD를 빈 `src/`에서 직접 만들며 익힌다.
- 테스트(단위, 통합, E2E), 브라우저 동작 원리와 성능 최적화, 디자인 시스템 기반 UI, 배포 자동화와 운영 품질 관리.

커밋은 **아주 작은 단위**로. 논리적 변경 1개 = 커밋 1개. 메시지는 영어 conventional commits (`feat: add trending industry strip to home`).

## 피처가 끝나면 (항상, 이 순서로)

"피처 하나 완료" = 리뷰 → 수정 → 위키 기록까지가 한 세트다. 커밋만 하고 끝내지 않는다.

0. **`npm test`** (Vitest 도입 후부터) — 금액 계산 함수를 건드렸으면 여기서 걸린다. 빨간불이면 아래로 안 넘어간다.
1. **`/review`** — 이 저장소의 학습 모드 검수 스킬. 힌트 중심으로 먼저 사용자가 스스로 고칠 기회를 준다.
2. **커밋** (작은 단위로).
3. **`Skill(mattpocock-skills:code-review)`** — 아래 입력을 **미리 채워서** 실행한다. 물어보느라 멈추지 말 것.
4. 지적사항을 **사용자가 직접 고친다**. 학습 모드가 여기서도 적용된다 — 리뷰 결과를 그대로 읽어주고 내가 Edit 하는 게 아니라, 어떤 원칙을 왜 어겼는지 설명하고 사용자가 수정한다. 반박할 근거가 있으면 안 고쳐도 된다(판단 근거를 남긴다).
5. **기록 갱신**: 작업 기록은 저장소 밖 개인 위키에 남긴다. 절차는 `CLAUDE.local.md`에 있다.

### code-review 스킬에 넘길 입력

플러그인 스킬이므로 **반드시 `mattpocock-skills:code-review`** 로 호출한다. 이름만 `code-review`면 Claude Code 내장 스킬이 잡힌다.

| 스킬이 요구하는 것 | 이 프로젝트에서 |
|---|---|
| **fixed point** | 이 피처의 **첫 커밋 직전 SHA**. 피처 착수 시 `git rev-parse HEAD`로 찍어두고 그걸 쓴다. 못 찾으면 그때만 사용자에게 묻는다. |
| **spec 출처** | GitHub 이슈가 있으면 이슈, 없으면 개인 위키의 계획 문서. 위키 문서 경로는 `CLAUDE.local.md`에 있다. |
| **standards 출처** | `CODING_STANDARDS.md`/`CONTRIBUTING.md` 없음. **이 CLAUDE.md**(디자인 시스템·구조·포맷 절)와 `src/_app/globals.css`의 토큰이 표준 문서다. 여기에 스킬 자체의 smell baseline이 얹힌다. |
| **docs/agents/issue-tracker.md** | 없고, 만들지 않는다. `/setup-matt-pocock-skills`를 돌리지 말 것. |

Standards 축에서 특히 볼 것: 토큰 대신 하드코딩된 색·반경, Tailwind 클래스 문자열 조립, `rise`/`fall` 색 반전, `'use client'` 남용, 라우트 파일에 들어간 로직.

상황별로만 쓰는 것 — 버그를 파야 하면 `mattpocock-skills:diagnosing-bugs`, 모듈 경계가 흔들리면 `mattpocock-skills:codebase-design`. 매번 돌리지 않는다.

### 테스트

**Vitest, 순수 계산 함수만.** 평균단가 · 실현손익 · 평가손익 · 수익률 — 틀려도 화면상 그럴듯해 보여서 눈으로 못 잡는 것들이다. 중심은 이 단위 테스트다. 2026-11-17 홍 결정으로 통합 테스트와 E2E도 학습 범위에 넣는다. 크기는 핵심 흐름(로그인, 매수, 매도, 자산 확인) 기준으로 작게 잡고, 도구와 개수는 해당 피처에 들어갈 때 홍과 정한다.

- **기댓값은 손으로 먼저 계산해서 적는다.** 코드를 돌려 나온 값을 기댓값에 붙여넣으면 "지금 이렇게 동작함"을 박제할 뿐 아무것도 검증하지 못한다.
- 테스트는 계산 함수를 **만드는 그 자리에서** 쓴다. 나중으로 미루지 않는다 (계획의 절대 컷 금지 항목).
- 계산 함수는 컴포넌트 밖 `model/` 세그먼트에 두고, UI와 Server Action이 **같은 함수**를 쓰게 한다. 두 곳 숫자가 어긋나는 걸 막는 유일한 방법이다.
- 금액은 원 단위 정수(`bigint`), 코인 수량은 `numeric(30,8)`. **float 금지** — 테스트가 잡아야 할 1순위가 이 오차다.
- 금액 계산 함수를 처음 만드는 피처(시장가 매수와 매도)에서 `Skill(mattpocock-skills:tdd)`를 쓴다 (기댓값 → 실패 확인 → 구현 순서). 그 밖의 피처에서는 상시 사용하지 않는다.

## 스택

- Next.js **16.2.10** (App Router, Turbopack) / React 19 / TypeScript 5
- Tailwind CSS **v4** (CSS-first 설정, `tailwind.config`는 없음)
- DB는 Neon Postgres + Drizzle이다. `src/shared/db`의 스키마와 `drizzle/` 마이그레이션은 이전 구현에서 그대로 남겼다.
- 인증은 Clerk다. 패키지와 키만 있고 연결 코드(`proxy.ts`, Provider, 로그인 라우트)는 다시 만든다.

```
npm run dev     # 개발 서버
npm run build   # 프로덕션 빌드
npm run lint    # eslint (next lint는 16에서 제거됨)
npm run lint:fsd  # steiger — FSD 계층 규칙 검사. 위반 0이 기본값
```

## Next.js 16 갓차

학습 데이터와 다른 부분이 많다. 확신이 없으면 `node_modules/next/dist/docs/`를 먼저 읽을 것.

- `params` / `searchParams`는 **Promise** — `await` 필수. route handler의 `ctx.params`도 마찬가지.
- `fetch`는 기본 **캐시 안 함** — 필요하면 `{ next: { revalidate: N } }` 명시.
- middleware는 **`proxy.ts`** 로 이름이 바뀜.
- `next lint` 제거 → `eslint` 직접 실행.

## 디자인 시스템

토큰과 유틸리티는 전부 `src/_app/globals.css`의 `@theme` / `@utility`에 있다. 하드코딩된 색·반경 값을 새로 만들지 말고 토큰을 쓴다.

새 구현의 디자인 기준은 [v0 Financial Dashboard](https://v0.app/templates/financial-dashboard-DuidKNEmCKf)다. 아래 토큰은 이전 디자인에서 온 것이라, 기준과 맞지 않는 토큰은 홍과 정해서 `globals.css`에서 고친다. 컴포넌트 안에서 값을 덮어쓰지 않는다.

화면 시안은 `design/coinpilot.pen`(pen.dev)에 있다. 로그인, 대시보드, 거래소, 내 자산, 랭킹 5개 화면을 1440px로 그렸고 PNG는 `design/screens/`에 있다. 2026-11-17에 에이전트가 만든 초안이다. 시안의 `radius-card` 16과 글꼴 Inter(Pen에 Pretendard가 없어 대신 쓴 것)는 `globals.css`와 다르다. 홍이 정하기 전에는 토큰을 고치지 않는다. 시안의 `radius-control` 10은 2026-11-18 홍 결정으로 `globals.css`에 추가했다. 아이콘 배경이나 입력 칸 같은 작은 요소의 모서리에 `rounded-control`로 쓴다.

- 표면: `glass` (카드, radius 24px), `glass-pill` (네비 바 등, radius 28px)
- 텍스트: `text-text-primary` / `text-text-secondary` / `text-text-tertiary`
- **등락 색은 한국 관례** — `rise`는 **빨강**(#ff5b6b, 상승), `fall`은 **파랑**(#64a7ff, 하락). 서구권 관례로 뒤집지 말 것.
- 강조: `accent`(파랑), `warn`(주황), `purple`
- 폰트: Pretendard variable (`src/_app/fonts/`), `next/font/local`로 로드

Tailwind 동적 클래스 주의: 클래스명을 문자열 조립으로 만들면 안 된다. 완성된 클래스명을 데이터에 담아 고르는 방식을 쓴다 (이전 구현 태그의 `InvestorTrendCard.tsx`에 있는 `fill` / `label` 참고).

## 구조 — Feature-Sliced Design 2.1

Next.js 라우팅과 FSD의 `app`/`pages` 이름이 충돌하므로 [FSD 공식 가이드](https://feature-sliced.design/docs/guides/tech/with-nextjs)대로 **Next 라우팅은 루트 `app/`, FSD 계층은 `src/`**에 두고 FSD의 app/pages는 `_app`/`_pages`로 쓴다.

```
app/                     # Next 라우팅 전용. page.tsx는 _pages로 넘기는 한 줄 re-export만
  layout.tsx page.tsx    # 2026-11-17 정리 뒤 이 둘뿐. 화면 라우트는 만들면서 추가한다
src/
  _app/                  # 전역 설정 — globals.css, fonts/ (앱에 하나뿐인 것)
  _pages/<name>/         # 화면 하나 (아직 없음)
  widgets/<name>/        # 화면 덩어리 (첫 슬라이스는 app-shell, 아직 없음)
  features/<name>/       # 유저 행동 (매수, 매도. 아직 없음)
  entities/<name>/       # 비즈니스 명사 (아직 없음)
  shared/                # 도메인 지식 0인 부품 — ui/ api/ lib/ config/ db/ (지금은 db/만 있다)
```

계층 규칙 (`npm run lint:fsd`가 검사):

1. **위 계층은 아래 계층만 import** (`_app` → `_pages` → `widgets` → `features` → `entities` → `shared`).
2. **같은 계층 슬라이스끼리 import 금지** — 공통이 필요하면 아래로 내린다.
3. **슬라이스 접근은 `index.ts` 경유** (`@/widgets/header`, 깊은 경로 금지). `export *` 금지 — 공개 목록이 눈에 보여야 한다. `shared`/`_app`은 슬라이스가 없어 세그먼트가 문이다 (`@/shared/ui`).

슬라이스 판별: 명사 → entity · 유저 행동(동사) → feature · 화면 덩어리 → widget. **애매하면 widget에 통째로**, 재사용이 실제로 생길 때 내린다. 슬라이스 이름은 컴포넌트명이 아니라 역할로 (`TopNav` → `header`). 세그먼트는 `ui` / `api` / `model`(타입·순수 계산) / `lib` / `config`.

`steiger.config.ts`에서 끈 규칙 3개는 각각 주석에 이유가 있다 — 새로 끄려면 같은 방식으로 이유를 남긴다.

- 컴포넌트는 `export default function`, 파일명 = 컴포넌트명(PascalCase). index.ts에서 `export { default as X } from './ui/X'`로 이름을 붙여 공개.
- import는 `@/` 별칭 사용.
- 한 파일에서만 쓰는 보조 컴포넌트는 같은 파일 아래쪽에 둔다.
- 서버 컴포넌트가 기본. `'use client'`는 정말 필요할 때만.

## 포맷

Prettier: 홑따옴표, 세미콜론 있음, 스페이스 2칸. 텍스트는 한국어.

## 검증

화면 확인은 사람이 직접 하고 `design/screens/`의 시안 PNG와 대조한다.
`.pen` 파일은 Pen 앱에 문서가 열려 있을 때 pencil MCP로 읽고 고친다. 세션에 pencil 도구가 붙지 않았으면 `/mcp`로 다시 연결한다.
