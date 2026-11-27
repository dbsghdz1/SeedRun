# 용어와 데이터 지도

코드를 쓰다가 「이 변수에 지금 무엇이 들었지?」, 「이 함수는 무엇을 받아 무엇을 주지?」가 막히면 여기를 본다. 코드를 바꾸면 이 문서도 같이 고친다.

예시 숫자는 모두 같은 상황 하나에서 나온다: **비트코인 0.032개를 142,500,000원에 샀고, 지금 가격은 151,280,000원이다.**

## 1. 숫자의 네 가지 모양

이 프로젝트에서 가장 헷갈리는 부분이다. **같은 가격이 어디서 왔느냐에 따라 모양이 다르다.**

| 모양 | 어디서 나오나 | 142,500,000원은 | 0.032개는 |
|---|---|---|---|
| **원 정수** (`bigint`) | 현금, 금액, 수수료, 손익 | `142_500_000n` | 해당 없음 |
| **1억 배 정수** (`bigint`) | 계산 함수에 넣는 가격과 수량 | `14_250_000_000_000_000n` | `3_200_000n` |
| **소수 문자열** (`string`) | DB의 `numeric(30,8)` 칸을 읽으면 | `'142500000.00000000'` | `'0.03200000'` |
| **JS 숫자** (`number`) | 업비트 API 응답 | `142500000` | 해당 없음 |

- **왜 1억 배인가:** 코인 수량은 0.00000001개까지 있다. 소수(`float`)로 계산하면 0.1 + 0.2 = 0.30000000000000004 같은 오차가 생겨 돈 계산에 쓸 수 없다. 그래서 1억을 곱해 정수로 만든 뒤 `bigint`로 계산한다.
- **계산은 항상 `bigint`로 한다.** 문자열과 숫자는 계산 전에 바꾼다.

### 모양 바꾸는 함수

| 함수 | 위치 | 받는 것 → 주는 것 | 예시 |
|---|---|---|---|
| `fromDecimalString` | `shared/lib/decimal.ts` | 소수 문자열 → 1억 배 정수 | `'0.03200000'` → `3_200_000n` |
| `toDecimalString` | `shared/lib/decimal.ts` | 1억 배 정수 → 소수 문자열 (DB에 쓸 때) | `3_200_000n` → `'0.03200000'` |
| `toScaledPrice` | `entities/market/model/toScaledPrice.ts` | JS 숫자 → 1억 배 정수 | `151280000` → `15_128_000_000_000_000n` |
| `toWonAmount` | `shared/lib/toWonAmount.ts` | (1억 배 수량, 1억 배 가격) → 원 정수. 원 아래는 버림 | `(3_200_000n, 14_250_000_000_000_000n)` → `4_560_000n` |

`toWonAmount`가 하는 일: 1억 배끼리 곱하면 1억 × 1억 = 10¹⁶배가 되므로, 곱한 뒤 10¹⁶으로 나눠 원으로 되돌린다.

## 2. 용어 표

| 한국어 | 뜻 | 식 | 코드 이름 | 모양 | 예시 |
|---|---|---|---|---|---|
| 보유 수량 | 갖고 있는 코인 개수 | | `quantity` | DB는 소수 문자열, 계산은 1억 배 | `'0.03200000'`, `3_200_000n` |
| 평균 매수가 | 산 가격의 평균. 여러 번 사면 수량으로 가중 평균 | `calculateAvgPrice` | `avgBuyPrice` | DB는 소수 문자열, 계산은 1억 배 | `'142500000.00000000'` |
| 현재가 | 지금 시장에서 거래된 가격 | 업비트 응답 | `trade_price`, 바꾼 뒤 `currentPrice` | 업비트는 JS 숫자, 계산은 1억 배 | `151280000` |
| 주문 금액 | 매수할 때 사용자가 입력한 금액 | | `amount` | 원 정수 | `4_560_000n` |
| 수수료 | 거래 금액의 0.05%. 원 아래는 버림 | 금액 × 5 ÷ 10000 | `fee` | 원 정수 | `2_280n` |
| 총비용 | 매수할 때 현금에서 빠지는 돈 | 주문 금액 + 수수료 | `cost` | 원 정수 | `4_562_280n` |
| **매수금액** | 살 때 쓴 돈 (수수료 제외) | 수량 × 평균 매수가 | `buyAmount` | 원 정수 | `4_560_000n` |
| **평가금액** | 지금 팔면 받을 돈 (수수료 제외) | 수량 × 현재가 | `evaluationAmount` | 원 정수 | `4_840_960n` |
| **평가손익** | 지금 팔면 얼마 벌거나 잃나. 아직 확정 아님 | 평가금액 − 매수금액 | `pnl` | 원 정수, 음수 가능 | `280_960n` |
| **수익률** | 평가손익이 매수금액의 몇 %인가 | 평가손익 × 10000 ÷ 매수금액 | `returnRate` | **% × 100** 정수. 0 쪽으로 자름 | `616n` = 6.16% |
| 판 금액 | 매도로 받는 돈 (수수료 빼기 전) | 판 수량 × 현재가 | `proceeds` | 원 정수 | |
| 실현손익 | 팔아서 확정된 손익. 매도 수수료까지 뺀다 | 판 금액 − 수수료 − 판 수량 × 평균 매수가 | `realizedPnl` | 원 정수, 음수 가능 | |
| 보유 현금 | 지금 쓸 수 있는 원화 | | `cashKrw` | 원 정수 | 처음 `10_000_000n` |
| 총투입원금 | 지금까지 넣은 원화 전부. 처음 1,000만 원 + 광고 보상 | | `totalDeposited` | 원 정수 | `10_000_000n` |
| 총 보유자산 | 현금과 코인을 합친 지금 가치 | 보유 현금 + 평가금액 합계 | (아직 없음) | 원 정수 | |
| 랭킹 수익률 | 랭킹 순서를 정하는 값. 충전해도 오르지 않게 원금 기준 | (총 보유자산 − 총투입원금) ÷ 총투입원금 | (아직 없음) | | |

**헷갈리기 쉬운 것**
- **가격과 금액은 다르다.** 가격은 코인 1개의 값(`avgBuyPrice`, `currentPrice`), 금액은 수량 × 가격(`buyAmount`, `evaluationAmount`)이다.
- **평가손익과 실현손익은 다르다.** 평가손익은 화면을 열 때마다 현재가로 다시 계산하고 저장하지 않는다. 실현손익은 매도할 때 한 번 계산해서 `orders`에 저장한다.
- **내 자산의 수익률과 랭킹 수익률은 다르다.** 내 자산은 산 코인 기준(평가손익 ÷ 매수금액), 랭킹은 계좌 전체 기준(총투입원금 대비)이다.

## 3. 계산 함수

| 함수 | 위치 | 받는 것 → 주는 것 | 테스트 |
|---|---|---|---|
| `calculateFee(amount)` | `entities/order/model/calculateFee.ts` | 원 → 수수료 원 | `calculateFee.test.ts` |
| `calculateCost(amount)` | `features/market-buy/model/calculateBuy.ts` | 주문 금액 → 총비용 | `calculateBuy.test.ts` |
| `calculateQuantity(amount, price)` | 같은 파일 | (원, 1억 배 가격) → 1억 배 수량 | 같은 파일 |
| `calculateAvgPrice(heldQuantity, heldAvgPrice, buyQuantity, buyPrice)` | 같은 파일 | 기존 보유와 이번 매수 → 새 평균 매수가 (1억 배) | 같은 파일 |
| `calculateSellQuantity(heldQuantity, rate)` | `features/market-sell/model/calculateSell.ts` | (1억 배 수량, 1~100 비율) → 팔 수량. 끝수 버림 | `calculateSell.test.ts` |
| `calculateRealizedPnl(proceeds, fee, quantity, avgBuyPrice)` | 같은 파일 | → 실현손익 원 | 같은 파일 |
| `calculateUnrealizedPnl({ quantity, avgBuyPrice, currentPrice })` | `entities/holding/model/calculateUnrealizedPnl.ts` | 1억 배 세 개 → 평가손익 원 | `calculateUnrealizedPnl.test.ts` |
| `calculateReturnRate({ pnl, buyAmount })` | `entities/holding/model/calculateReturnRate.ts` | 원 두 개 → % × 100. 매수금액 0이면 0 | `calculateReturnRate.test.ts` |

함수가 무엇을 하는지 모르겠으면 **구현보다 테스트 파일을 먼저 읽는다.** 테스트가 「이걸 넣으면 이게 나온다」의 예시 모음이다.

## 4. 데이터를 가져오는 함수

| 함수 | 위치 | 받는 것 → 주는 것 |
|---|---|---|
| `getMyAccount()` | `entities/account` | (로그인한 사용자) → `accounts` 한 줄. 계좌가 없으면 만들고 준다. 로그인 안 했으면 `null` |
| `getHoldings(userId)` | `entities/holding` | 사용자 아이디 → `holdings` 줄 배열 |
| `getCurrentPrice(coinCode)` | `entities/market` | `'KRW-BTC,KRW-ETH'` (쉼표로 이은 마켓 코드) → `[{ market, trade_price }, ...]`. **순서는 보장 안 됨** |
| `getKrwMarkets()` | `entities/market` | → `[{ market, korean_name, english_name }, ...]` 원화 마켓 전체 |
| `getCandles(market)` | `entities/market` | 마켓 코드 → `[{ candle_date_time_kst, trade_price }, ...]` 10분봉 |

## 5. DB 테이블

DB에서 읽으면 `bigint` 칸은 `bigint`로, `numeric` 칸은 **소수 문자열**로 온다.

### `users`: 사용자

| 칸 | DB 타입 | 코드에서 받는 모양 | 뜻 |
|---|---|---|---|
| `clerk_user_id` | text, 기본 키 | `string` | Clerk 사용자 아이디 |
| `nickname` | text | `string` | 표시 이름 |
| `created_at` | timestamptz | `Date` | 가입 시각 |

### `accounts`: 계좌 (사용자당 하나)

| 칸 | DB 타입 | 코드에서 받는 모양 | 뜻 |
|---|---|---|---|
| `user_id` | text, 기본 키 | `string` | |
| `cash_krw` | bigint | `bigint`, 원 | 보유 현금 |
| `total_deposited` | bigint | `bigint`, 원 | 총투입원금 |

### `holdings`: 보유 코인 (사용자 × 마켓마다 한 줄)

| 칸 | DB 타입 | 코드에서 받는 모양 | 예시 |
|---|---|---|---|
| `user_id` | text | `string` | |
| `market` | text | `string` | `'KRW-BTC'` |
| `quantity` | numeric(30,8) | **소수 문자열** | `'0.03200000'` |
| `avg_buy_price` | numeric(30,8) | **소수 문자열** | `'142500000.00000000'` |

- 기본 키는 (`user_id`, `market`) 묶음이다. 한 사용자 안에서 `market`은 겹치지 않는다. 그래서 목록의 `key`로 `market`을 쓴다.
- 다 팔면 줄이 지워진다.

### `orders`: 주문 기록 (매수, 매도마다 한 줄)

| 칸 | DB 타입 | 코드에서 받는 모양 | 뜻 |
|---|---|---|---|
| `id` | uuid | `string` | |
| `user_id`, `market` | text | `string` | |
| `side` | `'BUY'` 또는 `'SELL'` | `string` | 구분 |
| `quantity` | numeric(30,8) | 소수 문자열 | 체결 수량 |
| `price` | numeric(30,8) | 소수 문자열 | 체결가 |
| `amount` | bigint | `bigint`, 원 | 매수는 주문 금액, 매도는 판 금액 |
| `fee` | bigint | `bigint`, 원 | 수수료 |
| `realized_pnl` | bigint, 빈칸 가능 | `bigint` 또는 `null` | 매도만 실현손익, 매수는 `null` |
| `reason`, `review`, `reviewed_at` | | | 매매일기용. 이번 범위 아님 |
| `created_at` | timestamptz | `Date` | 체결 시각 |

### 아직 쓰지 않는 테이블

- `ad_rewards`: 광고 보상 기록 (`amount` 원, `provider_txn_id`는 중복 지급 방지용).
- `rank_snapshots`: 랭킹 저장용 (`return_rate`, `total_value`, `rank`).

## 6. 업비트 응답 모양

시세(`/v1/ticker?markets=KRW-BTC,KRW-ETH`)는 마켓마다 객체 하나가 든 배열이다. 우리가 쓰는 칸은 두 개뿐이다.

```ts
[
  { market: 'KRW-BTC', trade_price: 151280000, /* 그 밖의 칸은 안 씀 */ },
  { market: 'KRW-ETH', trade_price: 4936000 },
]
```

보낸 순서와 받는 순서가 같다는 보장이 없으니 `prices[0]`처럼 위치로 고르지 말고 `find`로 `market`이 같은 것을 찾는다.
