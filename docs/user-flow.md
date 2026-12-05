# 사용자 흐름

지금 코드(2026-12-05, `main` 68b3af2 기준)에서 사용자가 할 수 있는 행동과 화면 사이 이동이다.

![사용자 흐름](./userFlow.svg)

그림 원본은 `userFlow.svg` 자체다(편집 정보가 들어 있다). [excalidraw.com](https://excalidraw.com)에 끌어다 놓으면 이어서 고칠 수 있다.

## 행동 목록

| 화면 | 행동 | 로그인 | 코드 위치 |
|---|---|---|---|
| 로그인 | 로그인한다 | - | `SignInPage`의 Clerk `<SignIn>` |
| 로그인 | 회원가입한다 | - | 같은 컴포넌트의 `withSignUp` |
| 로그인 | 거래소로 간다 | - | **없음, 만들 것** |
| 거래소 | 코인 시세를 본다 | 아니오 | `MarketList`, `MarketTicker` |
| 거래소 | 코인을 검색한다 | 아니오 | `MarketList` 검색 칸 |
| 거래소 | 코인을 고른다 | 아니오 | `MarketList` 줄 링크 (`?market=`) |
| 거래소 | 기간별 그래프를 본다 | 아니오 | `PriceChart` 탭 (`?range=`) |
| 거래소 | 매수/매도 탭을 바꾼다 | 아니오 | `OrderPanel` |
| 거래소 | 금액이나 비율을 고른다 | 예 | `BuyForm` 10%~최대, `SellForm` 비율 |
| 거래소 | 매수한다 | 예 | `BuyForm` → `buyMarket` |
| 거래소 | 매도한다 | 예 | `SellForm` → `sellMarket` |
| 내 자산 | 자산 요약을 본다 | 예 | `PortfolioPage` 요약 칸 |
| 내 자산 | 보유 코인별 손익을 본다 | 예 | `PortfolioPage` 보유 코인 표 |
| 내 자산 | 코인을 골라 거래소로 간다 | 예 | 「거래」 링크 (`/?market=`) |
| 내 자산 | 매매 내역을 본다 | 예 | **없음, 만들 것** |
| 공통 틀 | 로그인 화면으로 간다 | 아니오 | `SidebarUser` |
| 공통 틀 | 로그아웃한다 | 예 | `AppShell`의 Clerk `<UserButton>` |
| 공통 틀 | 화면을 옮긴다 | 화면마다 | `NavMenu` (거래소, 내 자산, 랭킹. 랭킹은 「준비 중」) |

## 나중에 볼 것

- 코인 줄 링크는 `?market=`만 넘겨서, 다른 코인을 고르면 차트 기간이 기본값으로 돌아간다.
- 로그인 뒤 어디로 가는지는 코드에 없고 Clerk 기본값(`/`)을 따른다.
