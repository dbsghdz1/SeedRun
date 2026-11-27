# 📖 CoinPilot 용어와 데이터 가이드

CoinPilot의 코드에는 돈과 관련된 숫자가 많이 등장합니다. 이 문서는 그 숫자들이 **어떤 뜻인지**, **코드에서 어떤 이름과 모양으로 다니는지**, **DB에는 어떻게 저장되는지**를 한곳에 모아 둔 안내서입니다.

코드를 읽다가 「이 변수에는 지금 무엇이 들어 있지?」, 「이 함수는 무엇을 받아서 무엇을 돌려주지?」가 궁금해지면 이 문서를 펼쳐 보세요.

> [!TIP]
> 문서의 예시는 모두 한 가지 상황을 기준으로 합니다.
> **비트코인 0.032개를 142,500,000원에 샀고, 지금 시세는 151,280,000원입니다.**

## 목차

1. [숫자가 다니는 길](#1-숫자가-다니는-길)
2. [같은 숫자, 네 가지 모양](#2-같은-숫자-네-가지-모양)
3. [용어 사전](#3-용어-사전)
4. [계산 함수](#4-계산-함수)
5. [데이터를 가져오는 함수](#5-데이터를-가져오는-함수)
6. [DB 테이블](#6-db-테이블)
7. [업비트 응답](#7-업비트-응답)

---

## 1. 숫자가 다니는 길

화면에 「평가손익 +280,960원」이 찍히기까지 숫자는 이런 길을 지나옵니다.

```mermaid
flowchart LR
  DB[("DB<br/>holdings")] -->|"'0.03200000'<br/>소수 문자열"| F1[fromDecimalString]
  UP["업비트 API"] -->|"151280000<br/>JS 숫자"| F2[toScaledPrice]
  F1 -->|"3_200_000n"| CALC["계산 함수<br/>toWonAmount<br/>calculateUnrealizedPnl"]
  F2 -->|"15_128_000_000_000_000n"| CALC
  CALC -->|"280_960n<br/>원 정수"| UI["화면"]
```

핵심은 **서로 다른 곳에서 온 숫자를 먼저 같은 모양으로 맞춘 뒤 계산한다**는 것입니다.

---

## 2. 같은 숫자, 네 가지 모양

이 프로젝트에서 가장 헷갈리기 쉬운 부분입니다. 같은 142,500,000원이라도 어디에서 온 값이냐에 따라 생김새가 다릅니다.

| 모양 | 이럴 때 만나요 | 142,500,000원 | 0.032개 |
|---|---|---|---|
| 💵 **원 단위 정수** `bigint` | 현금, 금액, 수수료, 손익 | `142_500_000n` | |
| 🔢 **1억 배 정수** `bigint` | 계산 함수에 넣는 가격과 수량 | `14_250_000_000_000_000n` | `3_200_000n` |
| 🗄️ **소수 문자열** `string` | DB의 `numeric(30,8)` 칸을 읽었을 때 | `'142500000.00000000'` | `'0.03200000'` |
| 🌐 **JS 숫자** `number` | 업비트 API 응답을 받았을 때 | `142500000` | |

> [!NOTE]
> **왜 1억 배로 바꿔서 계산할까요?**
> 코인 수량은 소수점 아래 8자리(0.00000001개)까지 내려갑니다. 이걸 JS의 일반 숫자로 계산하면 `0.1 + 0.2 = 0.30000000000000004` 같은 오차가 생깁니다. 돈 계산에서 이런 오차는 허용할 수 없으니, 1억을 곱해 정수로 만든 다음 `bigint`로 계산합니다.
> 그래서 **계산은 언제나 `bigint`로** 하고, 문자열이나 숫자는 계산 전에 모양부터 바꿉니다.

### 모양을 바꿔 주는 함수

| 함수 | 하는 일 | 예시 |
|---|---|---|
| `fromDecimalString` | DB의 소수 문자열을 1억 배 정수로 | `'0.03200000'` → `3_200_000n` |
| `toDecimalString` | 1억 배 정수를 DB에 저장할 소수 문자열로 | `3_200_000n` → `'0.03200000'` |
| `toScaledPrice` | 업비트의 JS 숫자를 1억 배 정수로 | `151280000` → `15_128_000_000_000_000n` |
| `toWonAmount` | 1억 배 수량과 1억 배 가격을 곱해 원 단위로 (원 아래는 버림) | `3_200_000n`, `14_250_000_000_000_000n` → `4_560_000n` |

`toWonAmount`는 1억 배끼리 곱하면 10¹⁶배가 되기 때문에, 곱한 다음 10¹⁶으로 나눠 원 단위로 되돌립니다.

<details>
<summary>파일 위치</summary>

- `fromDecimalString`, `toDecimalString`: `src/shared/lib/decimal.ts`
- `toScaledPrice`: `src/entities/market/model/toScaledPrice.ts`
- `toWonAmount`: `src/shared/lib/toWonAmount.ts`

</details>

---

## 3. 용어 사전

### 내 자산 화면에서 쓰는 말

| 용어 | 뜻 | 계산 | 코드 이름 | 예시 |
|---|---|---|---|---|
| 보유 수량 | 갖고 있는 코인 개수 | | `quantity` | 0.032개 |
| 평균 매수가 | 코인 1개를 평균 얼마에 샀는지. 여러 번 나눠 사면 수량을 반영해 평균을 냅니다 | | `avgBuyPrice` | 142,500,000원 |
| 현재가 | 지금 시장에서 마지막으로 거래된 가격 | | `trade_price` → `currentPrice` | 151,280,000원 |
| **매수금액** | 코인을 사는 데 쓴 돈 | 보유 수량 × 평균 매수가 | `buyAmount` | 4,560,000원 |
| **평가금액** | 지금 팔면 받을 수 있는 돈 | 보유 수량 × 현재가 | `evaluationAmount` | 4,840,960원 |
| **평가손익** | 지금 팔면 얼마를 벌거나 잃는지. 아직 팔지 않았으니 확정된 돈은 아닙니다 | 평가금액 − 매수금액 | `pnl` | +280,960원 |
| **수익률** | 평가손익이 매수금액의 몇 %인지 | 평가손익 ÷ 매수금액 × 100 | `returnRate` | +6.16% |

> [!IMPORTANT]
> 수익률은 소수점 둘째 자리까지 보여 주기 위해 **% 값에 100을 곱한 정수**로 다룹니다. 6.16%는 코드에서 `616n`입니다. 화면에 보여 줄 때만 소수점을 찍습니다. 소수점 셋째 자리부터는 0 쪽으로 버리므로, −3.594%는 −3.59%가 됩니다.

### 주문할 때 쓰는 말

| 용어 | 뜻 | 계산 | 코드 이름 | 예시 |
|---|---|---|---|---|
| 주문 금액 | 매수할 때 입력한 금액 | | `amount` | 4,560,000원 |
| 수수료 | 거래 금액의 0.05%. 원 아래는 버립니다 | 금액 × 0.0005 | `fee` | 2,280원 |
| 총비용 | 매수할 때 현금에서 실제로 빠지는 돈 | 주문 금액 + 수수료 | `cost` | 4,562,280원 |
| 판 금액 | 매도로 받는 돈 (수수료를 빼기 전) | 판 수량 × 현재가 | `proceeds` | |
| 실현손익 | 팔아서 확정된 손익. 매도 수수료까지 뺀 값입니다 | 판 금액 − 수수료 − 판 수량 × 평균 매수가 | `realizedPnl` | |

### 계좌와 랭킹에서 쓰는 말

| 용어 | 뜻 | 계산 | 코드 이름 |
|---|---|---|---|
| 보유 현금 | 지금 바로 쓸 수 있는 원화. 처음에 1,000만 원으로 시작합니다 | | `cashKrw` |
| 총투입원금 | 지금까지 계좌에 들어온 원화 전부 (시작 금액 + 광고 보상) | | `totalDeposited` |
| 총 보유자산 | 현금과 코인을 합친 지금 가치 | 보유 현금 + 평가금액 합계 | 아직 없음 |
| 랭킹 수익률 | 랭킹 순위를 정하는 값 | (총 보유자산 − 총투입원금) ÷ 총투입원금 | 아직 없음 |

> [!NOTE]
> 랭킹은 자산 총액이 아니라 **수익률**로 겨룹니다. 광고를 보고 받은 원화는 총투입원금에도 더해지기 때문에, 충전을 많이 한다고 순위가 오르지는 않습니다.

### 헷갈리기 쉬운 짝

- **가격 vs 금액**: 가격은 코인 1개의 값(`avgBuyPrice`, `currentPrice`)이고, 금액은 수량을 곱한 값(`buyAmount`, `evaluationAmount`)입니다.
- **평가손익 vs 실현손익**: 평가손익은 화면을 열 때마다 현재가로 새로 계산하며 저장하지 않습니다. 실현손익은 매도하는 순간 한 번 계산해 주문 기록에 남깁니다.
- **내 자산 수익률 vs 랭킹 수익률**: 내 자산 화면은 산 코인을 기준으로(평가손익 ÷ 매수금액), 랭킹은 계좌 전체를 기준으로(총투입원금 대비) 계산합니다.

---

## 4. 계산 함수

> [!TIP]
> 함수가 무엇을 하는지 궁금하면 **구현보다 테스트 파일을 먼저 읽어 보세요.** 테스트는 「이 값을 넣으면 이 값이 나온다」는 예시 모음이고, 기댓값은 모두 손으로 계산해 적었습니다.

### 매수

| 함수 | 받는 값 → 돌려주는 값 |
|---|---|
| `calculateFee(amount)` | 금액(원) → 수수료(원) |
| `calculateCost(amount)` | 주문 금액(원) → 총비용(원) |
| `calculateQuantity(amount, price)` | 주문 금액(원), 가격(1억 배) → 받을 수량(1억 배) |
| `calculateAvgPrice(heldQuantity, heldAvgPrice, buyQuantity, buyPrice)` | 기존 보유분과 이번 매수분 → 새 평균 매수가(1억 배) |

### 매도

| 함수 | 받는 값 → 돌려주는 값 |
|---|---|
| `calculateSellQuantity(heldQuantity, rate)` | 보유 수량(1억 배), 매도 비율(1~100) → 팔 수량(1억 배, 끝수 버림) |
| `calculateRealizedPnl(proceeds, fee, quantity, avgBuyPrice)` | 판 금액, 수수료, 판 수량, 평균 매수가 → 실현손익(원) |

### 보유 자산

| 함수 | 받는 값 → 돌려주는 값 |
|---|---|
| `calculateUnrealizedPnl({ quantity, avgBuyPrice, currentPrice })` | 수량, 평균 매수가, 현재가(모두 1억 배) → 평가손익(원) |
| `calculateReturnRate({ pnl, buyAmount })` | 평가손익, 매수금액(원) → 수익률(% × 100). 매수금액이 0원이면 0 |

<details>
<summary>파일과 테스트 위치</summary>

| 함수 | 구현 | 테스트 |
|---|---|---|
| `calculateFee` | `src/entities/order/model/calculateFee.ts` | `calculateFee.test.ts` |
| `calculateCost`, `calculateQuantity`, `calculateAvgPrice` | `src/features/market-buy/model/calculateBuy.ts` | `calculateBuy.test.ts` |
| `calculateSellQuantity`, `calculateRealizedPnl` | `src/features/market-sell/model/calculateSell.ts` | `calculateSell.test.ts` |
| `calculateUnrealizedPnl` | `src/entities/holding/model/calculateUnrealizedPnl.ts` | `calculateUnrealizedPnl.test.ts` |
| `calculateReturnRate` | `src/entities/holding/model/calculateReturnRate.ts` | `calculateReturnRate.test.ts` |

테스트 파일은 구현 파일과 같은 폴더에 있습니다.

</details>

---

## 5. 데이터를 가져오는 함수

| 함수 | 받는 값 → 돌려주는 값 |
|---|---|
| `getMyAccount()` | 로그인한 사용자의 계좌 한 줄. 계좌가 없으면 만들어서 돌려주고, 로그인하지 않았으면 `null` |
| `getHoldings(userId)` | 사용자 아이디 → 보유 코인 목록 |
| `getCurrentPrice(coinCode)` | 쉼표로 이은 마켓 코드(`'KRW-BTC,KRW-ETH'`) → 마켓별 현재가 목록 |
| `getKrwMarkets()` | 원화 마켓 전체 목록 (한글 이름, 영문 이름 포함) |
| `getCandles(market)` | 마켓 코드 → 24시간 치 10분봉 |

`getMyAccount`는 `src/entities/account`, `getHoldings`는 `src/entities/holding`, 나머지는 `src/entities/market`에 있습니다.

---

## 6. DB 테이블

> [!IMPORTANT]
> DB에서 값을 읽으면 `bigint` 칸은 `bigint`로, **`numeric` 칸은 소수 문자열로** 들어옵니다. 계산하기 전에 `fromDecimalString`으로 바꿔야 합니다.

```mermaid
erDiagram
  users ||--|| accounts : "계좌 하나"
  accounts ||--o{ holdings : "보유 코인"
  accounts ||--o{ orders : "주문 기록"
```

### `users` 사용자

| 칸 | DB 타입 | 코드에서 받는 값 | 설명 |
|---|---|---|---|
| `clerk_user_id` | text (기본 키) | `string` | Clerk 로그인 아이디 |
| `nickname` | text | `string` | 화면에 보이는 이름 |
| `created_at` | timestamptz | `Date` | 가입 시각 |

### `accounts` 계좌

사용자마다 하나씩, 처음 로그인할 때 만들어집니다.

| 칸 | DB 타입 | 코드에서 받는 값 | 설명 |
|---|---|---|---|
| `user_id` | text (기본 키) | `string` | |
| `cash_krw` | bigint | `bigint` (원) | 보유 현금 |
| `total_deposited` | bigint | `bigint` (원) | 총투입원금 |

### `holdings` 보유 코인

사용자가 가진 코인마다 한 줄씩 있습니다.

| 칸 | DB 타입 | 코드에서 받는 값 | 예시 |
|---|---|---|---|
| `user_id` | text | `string` | |
| `market` | text | `string` | `'KRW-BTC'` |
| `quantity` | numeric(30,8) | **소수 문자열** | `'0.03200000'` |
| `avg_buy_price` | numeric(30,8) | **소수 문자열** | `'142500000.00000000'` |

- 기본 키가 `user_id`와 `market`의 묶음이라, 한 사용자 안에서 같은 마켓은 한 줄뿐입니다. 그래서 목록을 그릴 때 `market`을 `key`로 씁니다.
- 코인을 전부 팔면 그 줄은 지워집니다.

### `orders` 주문 기록

매수와 매도가 체결될 때마다 한 줄씩 쌓입니다.

| 칸 | DB 타입 | 코드에서 받는 값 | 설명 |
|---|---|---|---|
| `id` | uuid | `string` | |
| `user_id`, `market` | text | `string` | |
| `side` | `'BUY'` 또는 `'SELL'` | `string` | 매수인지 매도인지 |
| `quantity` | numeric(30,8) | 소수 문자열 | 체결 수량 |
| `price` | numeric(30,8) | 소수 문자열 | 체결 가격 |
| `amount` | bigint | `bigint` (원) | 매수는 주문 금액, 매도는 판 금액 |
| `fee` | bigint | `bigint` (원) | 수수료 |
| `realized_pnl` | bigint (빈칸 가능) | `bigint` 또는 `null` | 매도일 때만 실현손익이 들어갑니다 |
| `created_at` | timestamptz | `Date` | 체결 시각 |

`reason`, `review`, `reviewed_at` 칸은 매매일기 기능을 위해 남겨 둔 자리이고 지금은 쓰지 않습니다.

### 준비만 해 둔 테이블

- `ad_rewards`: 광고 보상 지급 기록입니다. `provider_txn_id`가 겹치지 않게 막아 같은 보상이 두 번 들어가지 않게 합니다.
- `rank_snapshots`: 랭킹을 일정 간격으로 저장해 둘 자리입니다.

---

## 7. 업비트 응답

현재가 API(`https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH`)는 마켓마다 객체 하나씩 담긴 배열을 돌려줍니다. 응답에는 칸이 많지만 CoinPilot이 쓰는 칸은 두 개뿐입니다.

```ts
[
  { market: 'KRW-BTC', trade_price: 151280000 },
  { market: 'KRW-ETH', trade_price: 4936000 },
]
```

> [!WARNING]
> 응답 순서가 요청한 순서와 같다는 보장이 없습니다. `prices[0]`처럼 위치로 고르지 말고, `find`로 `market`이 같은 항목을 찾아 쓰세요.
