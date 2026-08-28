# AGENTS.md

**규칙 원본은 이 저장소의 `CLAUDE.md`다. 어떤 에이전트로 작업하든 코드를 만지기 전에 `CLAUDE.md`를 먼저 읽는다.**

이 파일이 존재하는 이유: 2026-08-23~28 D2(Neon + Drizzle) 작업을 Codex로 진행했는데, Codex는 관례상 `AGENTS.md`를 읽고 `CLAUDE.md`는 보지 않는다. 그래서 그 세션은 **프로젝트 규칙을 하나도 모르는 상태**로 돌았고, 결과적으로 D1에서 내린 구조 결정이 뒤집히고 위키 연동도 되지 않았다. 같은 일이 반복되지 않도록 둔다.

`CLAUDE.md`에서 특히 놓치기 쉬운 것 넷:

1. **학습 모드** — 사용자가 React/TS를 배우면서 직접 타이핑한다. **명시적으로 "네가 해줘"라고 하지 않는 한 `src/` 코드를 직접 수정하지 않는다.** 완성 코드를 먼저 주지 않고 개념 → 요구사항·힌트 → 사용자 타이핑 → 함께 검증 순으로 간다.
2. **FSD 2.1 구조** — 계층 순서, 슬라이스 접근은 `index.ts` 경유, `export *` 금지. `shared`/`_app`은 슬라이스가 없어 **세그먼트가 문**이다(`@/shared/ui`, `@/shared/api`, `@/shared/db`). `npm run lint:fsd` 위반 0이 기본값.
3. **금액은 원 단위 정수(`bigint`), 코인 수량·단가는 `numeric(30,8)`. float 금지.**
4. **위키 연동** — 이 프로젝트의 공식 기록은 코드가 아니라 Obsidian MyWiki vault다. 피처가 끝나거나 push할 때 같은 턴에 위키까지 갱신한다. 절차는 `CLAUDE.md`의 「LLM Wiki 연동」.

작업 전 읽을 것이 하나 더 있다: vault의 `프로젝트/개인/MyCryptoDiary/README.md`와 `학습 계획 2026-08-28.md`. **README에 이미 적힌 결정을 다시 논의하거나 뒤집지 않는다** — 뒤집으려면 근거를 대고 README부터 고친다.

## 현재 상태 (2026-08-29 기준)

브랜치 `feat/clerk-auth`. **D3(인증) 6블록 완료.** 서비스 표시명은 `CoinPilot`로 확정했고, 저장소·프로젝트 작업공간 이름은 `MyCryptoDiary`를 유지한다.

| 블록 | 상태 |
|---|---|
| 1 Clerk 앱·키·패키지 | 완료 — `@clerk/nextjs@7.8.2`, `.env.local`에 키 4개 |
| 2 `proxy.ts` + `ClerkProvider` | 완료 — `338e062` |
| 3 로그인·회원가입 라우트 | 완료 — `3001f51`. `app/sign-{in,up}/[[...]]/page.tsx` |
| 4 헤더 로그인 상태 | 완료 — `7e22168`. 가입·로그인·아바타 실동작 확인 |
| 5 계좌 lazy create | 완료 — `ffcb94c`. Clerk ID 기반 `users`·`accounts` 멱등 생성, Neon 실데이터·재호출 확인 |
| 6 보호 라우트 | 완료 — `6f47e54`. Route Group 공통 layout으로 홈·인증 화면 외 UI 보호 |

**D3 다음 작업**: D4 거래 엔진 ① 매수. Server Actions, DB 트랜잭션, 신뢰 경계, 입력 검증을 다룬다.

```
목표: 로그인한 유저의 계좌를 가져오되 없으면 만들어서 준다.
  auth()로 userId → 없으면 null
  → users + accounts에 삽입(현금 1,000만 / 원금 1,000만)
  → 조회해서 반환
동시 호출로 계좌가 2개 생기지 않아야 한다. accounts.userId가 PK이므로
"삽입하되 충돌 무시 → 조회" 순서가 안전하다. 선례: src/shared/db/seed.ts
```

**이 프로젝트에서 이미 두 번 겪은 함정** — "빌드 통과·화면 정상"이 곧 "동작한다"가 아니다.
- `db:seed`가 `client.ts`를 import하지 않아 드라이버 교체를 전혀 검증하지 못했다
- `proxy.ts`의 `matcher: []`가 미들웨어를 한 번도 실행시키지 않았다(확인법: `npm run build` 출력의 `ƒ Proxy (Middleware)` 줄)

검증할 때는 **무엇이 통과했는지**를 본다.

**Clerk v7(Core 3) 주의**: `SignedIn`/`SignedOut`/`Protect`는 제거됐다(`removedControlComponents`에서 export되며 런타임 에러를 던진다). 대체는 **`<Show when="signed-in" fallback={...}>`**. 웹의 대부분 예제가 아직 옛 API다.
