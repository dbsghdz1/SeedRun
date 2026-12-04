# 시퀀스

## 시장가 매수

매수 버튼을 누른 순간부터 「매수가 체결되었습니다」가 뜰 때까지다. 코드는 `src/features/market-buy/`.

```mermaid
sequenceDiagram
  autonumber
  actor U as 사용자
  participant B as 브라우저<br/>BuyForm
  participant S as Next 서버<br/>buyMarket
  participant C as Clerk
  participant X as 업비트 API
  participant D as Neon DB

  U->>B: 금액 입력, 매수 버튼
  B->>S: 폼 전송 (market, amount만)
  S->>C: auth() 쿠키 속 토큰 검사 (Clerk SDK)
  C-->>S: userId
  alt 로그인 안 함
    S-->>B: ok: false, 로그인을 하지 않았습니다
  end
  S->>S: 금액 검사 (숫자, 5,000원 이상)
  S->>X: 지금 이 코인 가격
  X-->>S: trade_price
  S->>S: 수량, 수수료, 총비용 계산
  S->>D: 트랜잭션 시작 (WebSocket)
  S->>D: accounts 현금 빼기 (현금 >= 총비용일 때만)
  alt 현금 부족
    D-->>S: 바뀐 줄 0개
    S-->>B: ok: false, 잔액이 부족합니다
  else 현금 충분
    S->>D: holdings 줄 있으면 수량, 평단가 고치기 / 없으면 새 줄
    S->>D: orders 주문 한 줄 쌓기
    D-->>S: 커밋
    S->>S: refresh() 화면 다시 그리기
    S-->>B: ok: true + 새 현금, 새 보유 수량
    B-->>U: 매수가 체결되었습니다
  end
```

## 읽을 거리

- **체결 가격은 서버가 정한다.** 브라우저는 금액과 코인 이름만 보낸다. 브라우저 값은 DevTools로 바꿀 수 있어서, 가격은 서버가 업비트에서 그 순간 다시 받아 온다 (`buyMarket.ts`).
- **돈 비교와 차감이 한 동작이다.** 「현금이 총비용 이상일 때만 빼라」를 쿼리 하나로 시킨다 (`placeBuyOrder.ts`의 `gte(accounts.cashKrw, cost)`). 바뀐 줄이 0개면 잔액 부족이다.
- **세 표를 한 트랜잭션으로 바꾼다.** 중간에 실패하면 현금만 빠지고 코인은 안 생기는 일이 없게 한다. 그래서 DB 연결은 HTTP가 아니라 WebSocket이다 (`src/shared/db/client.ts`).
- **DB와 이야기하는 건 서버뿐이다.** DB 주소에 비밀번호가 들어 있어서 브라우저에 두지 않는다. DB 파일에는 `import 'server-only'`가 붙어 있다.
