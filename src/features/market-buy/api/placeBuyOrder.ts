import 'server-only';
import { accounts, getDB, holdings, orders } from '@/shared/db';
import { and, eq, gte, sql } from 'drizzle-orm';
import { fromDecimalString, toDecimalString } from '@/shared/lib/decimal';
import { calculateAvgPrice } from '../model/calculateBuy';

// 이번 주문 값들. 전부 buyMarket이 계산해서 넘긴다.
type PlaceBuyOrderInput = {
  userId: string;
  market: string; // 'KRW-BTC'
  price: bigint; // 체결 가격. 1억분의 1원 단위 (1원 = 100000000n)
  amount: bigint; // 사용자가 입력한 주문 금액. 원 단위
  fee: bigint; // 수수료. 원 단위
  cost: bigint; // 현금에서 빠질 돈 = amount + fee. 원 단위
  quantity: bigint; // 이번에 받는 코인 수. 1억분의 1개 단위 (1개 = 100000000n)
};

// 매수 한 번을 DB에 기록한다. ①~④를 트랜잭션 하나로 묶어서
// 전부 저장되거나, 하나라도 실패하면 전부 취소된다.
//
// 문자열과 bigint 규칙
// - DB의 numeric(30,8) 칸(quantity, price, avg_buy_price)은 Drizzle이 문자열로 주고받는다. 예: '0.00100000'
// - DB의 bigint 칸(cash_krw, amount, fee)은 bigint 그대로 주고받는다.
// - 계산은 전부 bigint로 한다.
//   numeric 칸을 읽으면 바로 fromDecimalString으로 bigint로 바꾸고,
//   numeric 칸에 쓰기 직전에 toDecimalString으로 문자열로 바꾼다.
//
// 반환: true = 매수 체결, false = 잔액 부족 (아무것도 안 바뀜)
export async function placeBuyOrder({
  userId,
  market,
  price,
  amount,
  fee,
  cost,
  quantity,
}: PlaceBuyOrderInput) {
  const db = getDB();

  // 콜백이 return하면 COMMIT, 에러를 던지면 ROLLBACK.
  // 콜백 안에서는 db가 아니라 tx로만 쿼리를 보내야 트랜잭션에 들어간다.
  const result = await db.transaction(async (tx) => {
    // ① 현금 빼기
    // 잔고 확인과 차감을 SQL 한 문장으로 한다. (따로 하면 두 번 누를 때 둘 다 통과할 수 있다)
    // 잔고가 cost보다 적으면 WHERE에 걸리는 줄이 없어 빈 배열이 온다.
    // 이 UPDATE가 계좌 줄을 COMMIT까지 잠가서, 같은 사람의 다음 매수는 ②③④가 끝날 때까지 기다린다.
    const updatedAccounts = await tx
      .update(accounts)
      .set({ cashKrw: sql`${accounts.cashKrw} - ${cost}` })
      .where(and(eq(accounts.userId, userId), gte(accounts.cashKrw, cost)))
      .returning();

    // 아직 아무것도 안 바뀌었으니 return(COMMIT)으로 끝내도 안전하다.
    if (updatedAccounts.length === 0) return false;

    // ② 이 코인을 이미 갖고 있는지 읽기
    // (user_id, market)이 기본키라 결과는 0줄 아니면 1줄. 없으면 holding은 undefined.
    const [holding] = await tx
      .select()
      .from(holdings)
      .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));

    if (!holding) {
      // ③-a 처음 사는 코인: 새 줄. 산 가격이 곧 평균단가.
      await tx.insert(holdings).values({
        userId,
        market,
        quantity: toDecimalString(quantity),
        avgBuyPrice: toDecimalString(price),
      });
    } else {
      // ③-b 이미 갖고 있는 코인: 수량을 더하고 평균단가를 다시 계산.
      // 원래 있던 값 (DB에서 읽은 문자열 → bigint)
      const heldQuantity = fromDecimalString(holding.quantity);
      const heldAvgPrice = fromDecimalString(holding.avgBuyPrice);
      // 매수 후 값
      const newQuantity = heldQuantity + quantity;
      const newAvgPrice = calculateAvgPrice(
        heldQuantity, // 원래 수량
        heldAvgPrice, // 원래 평균단가
        quantity, // 이번에 산 수량 (합친 수량 아님)
        price, // 이번 체결 가격
      );

      await tx
        .update(holdings)
        .set({
          quantity: toDecimalString(newQuantity),
          avgBuyPrice: toDecimalString(newAvgPrice),
        })
        .where(and(eq(holdings.userId, userId), eq(holdings.market, market)));
    }

    // ④ 주문 기록 (거래 내역과 매매일기가 읽는 줄)
    // quantity, price는 numeric 칸이라 문자열로, amount, fee는 bigint 칸이라 그대로.
    // amount에 cost를 넣지 않는다. 수수료는 fee에 따로 적으니 두 번 세게 된다.
    await tx.insert(orders).values({
      userId,
      market,
      side: 'BUY',
      quantity: toDecimalString(quantity),
      price: toDecimalString(price),
      amount,
      fee,
    });
    return true;
  });
  return result;
}
