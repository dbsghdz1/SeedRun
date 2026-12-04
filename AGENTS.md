# AGENTS.md

**규칙 원본은 이 저장소의 `CLAUDE.md`다. 어떤 에이전트로 작업하든 코드를 만지기 전에 `CLAUDE.md`를 먼저 읽는다.** `CLAUDE.local.md`가 있으면 그것도 읽는다. 저장소에 올리지 않는 개인 작업 규칙(기록 위치, 문서 경로)이 거기 있다.

이 파일을 두는 이유: Codex 같은 에이전트는 관례상 `AGENTS.md`만 읽고 `CLAUDE.md`는 보지 않는다. 예전에 이 파일 없이 작업했다가 프로젝트 규칙을 모르는 채로 앞서 내린 구조 결정을 뒤집은 적이 있다.

`CLAUDE.md`에서 특히 놓치기 쉬운 것 넷:

1. **AI 협업 원칙**: 작성자가 직접 타이핑하며 익히는 프로젝트다. **명시적으로 "네가 해줘"라고 하지 않는 한 `src/` 코드를 직접 수정하지 않는다.** 완성 코드를 먼저 주지 않고 개념, 요구사항과 힌트, 작성자의 구현, 함께 검증 순으로 간다.
2. **FSD 2.1 구조**: 계층 순서, 슬라이스 접근은 `index.ts` 경유, `export *` 금지. `shared`/`_app`은 슬라이스가 없어 **세그먼트가 문**이다(`@/shared/ui`, `@/shared/api`, `@/shared/db`). `npm run lint:fsd` 위반 0이 기본값.
3. **금액은 원 단위 정수(`bigint`), 코인 수량과 단가는 `numeric(30,8)`. float 금지.**
4. **기록**: 피처가 끝나거나 push할 때 같은 턴에 개인 위키까지 갱신한다. 절차는 `CLAUDE.local.md`.

## 이 프로젝트에서 겪은 함정

"빌드 통과, 화면 정상"이 곧 "동작한다"가 아니다. 두 번 겪었다.

- `db:seed`가 `client.ts`를 import하지 않아 드라이버 교체를 전혀 검증하지 못했다
- `proxy.ts`의 `matcher: []`가 미들웨어를 한 번도 실행시키지 않았다(확인법: `npm run build` 출력의 `ƒ Proxy (Middleware)` 줄)

검증할 때는 **무엇이 통과했는지**를 본다.

**Clerk v7(Core 3) 주의**: `SignedIn`/`SignedOut`/`Protect`는 제거됐다(`removedControlComponents`에서 export되며 런타임 에러를 던진다). 대체는 **`<Show when="signed-in" fallback={...}>`**. 웹의 대부분 예제가 아직 옛 API다.
