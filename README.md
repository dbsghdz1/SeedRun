# SeedRun

가상 자금 1,000만 원으로 업비트 원화 마켓의 코인을 시장가에 사고파는 모의투자 거래소입니다. 로그인 전에도 시세와 차트를 볼 수 있고, 로그인하면 모의 주문을 내고 내 자산에서 보유 수량, 평균 매수가, 평가손익을 확인할 수 있습니다. 수익률 랭킹은 준비 중입니다.

[거래소 둘러보기](https://my-crypto-diary.vercel.app/)

## 서비스 화면과 시연 영상

비트코인 현재가가 바뀌는 모습을 녹화했습니다. 이어서 이더리움을 검색하고 주간 차트로 전환합니다.

![비트코인 현재가가 갱신된 뒤 ETH를 검색하고 이더리움의 주간 차트를 여는 시연](docs/media/exchange-demo.gif)

[거래소 화면 크게 보기](docs/media/exchange.jpg) | [시연 영상 보기 (MP4)](docs/media/exchange-demo.mp4)

## FSD를 도입한 이유와 비용

거래소 한 화면에는 시세 조회, 차트 표시, 주문 제출이 함께 있습니다. 이 셋은 바뀌는 이유가 다릅니다. Feature-Sliced Design을 도입해 화면을 조립하는 곳, 사용자의 행동을 처리하는 곳, 여러 화면이 공유하는 도메인 지식을 코드에서 구분했습니다.

| 경계 | SeedRun에서 맡은 일 |
| --- | --- |
| `app/`, `src/_pages/` | Next.js 라우트는 페이지를 연결합니다. 거래소 페이지가 초기 데이터를 읽고 목록, 차트, 주문 패널을 조립합니다. |
| `widgets/`, `features/` | 주문 패널은 매수와 매도 폼을 한곳에 보여 줍니다. 각 주문의 입력 검증, 계산, 저장은 해당 기능이 맡습니다. |
| `entities/`, `shared/` | 시세 저장소는 `entities/market`, 매수와 매도가 공유하는 수수료 규칙은 `entities/order`에 둡니다. 소수 8자리 변환처럼 도메인에 무관한 연산은 `shared/lib`에 둡니다. |

작은 기능에도 디렉터리와 공개 진입점인 `index.ts`가 생기고, 같은 계층의 슬라이스끼리 직접 참조할 수 없어 공통 코드의 위치를 정하는 비용이 듭니다. 한 위젯에서만 쓰는 검색 정렬은 그 위젯 안에 두고, 공유할 곳이 생겼을 때 아래 계층으로 옮깁니다. Next.js의 예약 이름과 겹치는 계층에는 `_app`, `_pages`라는 이름을 쓰고 의존 방향은 Steiger로 검사합니다. [거래소 페이지](src/_pages/exchange/ui/ExchangePage.tsx), [검색 정렬](src/widgets/market-list/model/searchMarkets.ts), [FSD 검사 설정](steiger.config.ts)

## 실시간 시세는 어떻게 화면에 도착하나

1. **첫 화면**을 열면 서버가 업비트 REST API로 원화 마켓 목록, 현재가, 선택한 기간의 캔들을 읽습니다. 이 값으로 화면을 먼저 그리고 브라우저의 시세 저장소를 채웁니다. [ExchangePage](src/_pages/exchange/ui/ExchangePage.tsx)
2. **실시간 갱신**은 구독자와 초기 마켓 목록이 모두 준비되면 시작합니다. 저장소가 WebSocket 하나를 열고, Zod 검사를 통과한 메시지만 마켓 코드별로 모읍니다. 500ms마다 종목별 최신 값만 반영해 그동안 같은 종목에 들어온 중간 시세는 건너뜁니다. [메시지 검증](src/entities/market/model/parseTickerMessage.ts), [시세 저장소](src/entities/market/api/tickerStore.ts)
3. **화면 구독**에는 React의 `useSyncExternalStore`를 씁니다. 목록은 전체 시세를, 현재가와 차트는 선택한 종목의 값을 읽습니다. 연결이 끊기면 2초 뒤에 재연결을 시도하고 마지막 구독자가 떠나면 소켓과 타이머를 정리합니다. [소켓 생명주기](src/entities/market/api/tickerConnection.ts), [현재가](src/widgets/market-ticker/ui/MarketTicker.tsx), [차트](src/widgets/price-chart/ui/PriceChart.tsx)

## 성능 최적화 전후

시장이 한산한 시간에 측정하면 코드가 같아도 더 빠르게 보일 수 있습니다. 업비트 시세를 한 번 녹화한 뒤 같은 메시지를 30초간 재생했습니다. Chrome의 CPU 속도를 4배 느리게 설정하고 Next.js 프로파일링 빌드에서 측정한 결과입니다. [시세 녹화본](recordings/upbit-ticker.json), [측정 스크립트](scripts/measure-market-list.mts)

| 변경 | 지표 | 적용 전 | 적용 후 | 측정 원본 |
| --- | --- | ---: | ---: | --- |
| 분리한 목록 행에 `memo` 적용 | React 커밋당 다시 그린 행 수 중앙값 | 303개 | 1개 | [전](measurements/extract.json) / [후](measurements/memo.json) |
| 시세를 500ms 단위로 묶어 반영 | 30초간 커밋별 렌더 시간 합계 | 831.4ms | 271.4ms | [전](measurements/memo.json) / [후](measurements/batch.json) |
| `useDeferredValue`로 검색 입력과 목록 필터링 분리 | 키 입력부터 다음 화면 갱신까지 걸린 시간 p95 | 51.2ms | 16.1ms | [전](measurements/batch-2.json) / [후](measurements/deferred-2.json) |
| 목록과 현재가의 시세 연결 통합 | 열린 WebSocket 수 | 2개 | 1개 | [전](measurements/before-22.json) / [후](measurements/after-22.json) |

행을 컴포넌트로 분리하기만 했을 때는 중앙값이 303개로 같았습니다. `memo`를 적용하자 시세 객체가 그대로인 행의 렌더를 건너뛸 수 있었습니다. 검색 지표는 입력한 글자가 그려질 때까지의 시간이며, 필터링한 목록이 완성되는 시간은 별도로 측정해야 합니다. 연결을 하나로 합쳤을 때 INP는 전후 모두 24ms였습니다. [행 분리 전](measurements/before.json), [행 분리 후](measurements/extract.json)

## 금융 데이터의 정확성

- **계산 단위**를 고정합니다. 현금과 주문 금액은 원 단위 `bigint`, 코인 수량과 단가는 소수점 아래 8자리를 보존하는 정수로 계산합니다. 업비트에서 숫자로 받은 가격은 주문 계산에 들어갈 때 8자리로 맞춥니다. 예를 들어 19,999원을 매수하면 0.05% 수수료의 원 미만을 버려 9원, 총 차감액은 20,008원입니다. 이 값을 단위 테스트의 기댓값으로 고정했습니다. [가격 변환](src/entities/market/model/toScaledPrice.ts), [수수료 계산](src/entities/order/model/calculateFee.ts), [매수 계산 테스트](src/features/market-buy/model/calculateBuy.test.ts)
- **체결 가격**은 주문 시점에 서버가 업비트에서 다시 조회합니다. 화면에 보이는 예상 체결가와 실제 모의 체결가는 그사이에 시세가 움직이면 달라질 수 있습니다. [매수 Server Action](src/features/market-buy/api/buyMarket.ts), [매도 Server Action](src/features/market-sell/api/sellMarket.ts)
- **현금, 보유 수량, 주문 기록**은 한 DB 트랜잭션에서 갱신합니다. 매수는 잔고가 수수료를 포함한 비용 이상인 행에서만 차감합니다. 매도는 보유 행을 잠근 뒤 남은 수량을 기준으로 계산해 동시 요청이 같은 수량을 중복 차감하는 일을 막습니다. [매수 트랜잭션](src/features/market-buy/api/placeBuyOrder.ts), [매도 트랜잭션](src/features/market-sell/api/placeSellOrder.ts)

## 주요 기술적 문제 해결 사례

| 사용자가 겪은 문제 | 원인과 해결 |
| --- | --- |
| `ETH`를 검색하면 테더가 이더리움보다 먼저 보였습니다. | `Tether`에도 `eth`가 들어 있어 부분 일치만으로는 두 종목을 구분할 수 없었습니다. 심볼 완전 일치, 이름이나 심볼의 접두사 일치, 부분 일치 순으로 점수를 매깁니다. 동점이면 원래 목록 순서를 유지합니다. [검색 점수](src/widgets/market-list/model/matchScore.ts), [정렬 테스트](src/widgets/market-list/model/searchMarkets.test.ts) |
| 1주 차트에서 다른 코인을 고르면 기간이 1일로 돌아갔습니다. | 종목 링크에 마켓 코드만 들어 있었습니다. 거래소 페이지에서 해석한 기간을 목록에 넘기고 종목 링크에 `market`과 `range`를 함께 담아 선택한 기간을 유지합니다. [종목 링크](src/widgets/market-list/ui/MarketList.tsx) |
| 현재가는 움직이는데 차트 끝점은 이전 가격에 머물렀습니다. | 차트는 서버에서 처음 받은 캔들만 그리고 있었습니다. 선택한 종목의 실시간 가격을 구독해 마지막 캔들의 가격만 교체합니다. 과거 캔들과 원본 배열이 보존되는지 테스트합니다. [차트 갱신 함수](src/widgets/price-chart/model/applyLivePrice.ts), [테스트](src/widgets/price-chart/model/applyLivePrice.test.ts) |

## 로컬 실행

Next.js, React, TypeScript, Tailwind CSS로 화면을 구성하고 Clerk로 인증합니다. 주문과 보유 자산은 Drizzle을 통해 Neon Postgres에 저장합니다. 로컬에서 인증과 주문을 사용하려면 Clerk 키와 데이터베이스 연결을 설정해야 합니다.

```sh
npm install
npm run dev
```

[로컬 거래소 열기](http://localhost:3000)

| 명령 | 용도 |
| --- | --- |
| `npm test` | Vitest 단위 테스트 |
| `npm run lint`, `npm run lint:fsd` | ESLint, FSD 계층 검사 |
| `npm run build`, `npm run start` | 프로덕션 빌드, 빌드한 서버 실행 |
