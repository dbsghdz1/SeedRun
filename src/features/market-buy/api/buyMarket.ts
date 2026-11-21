'use server';

import { toScaledPrice, getCurrentPrice } from '@/entities/market';
import { auth } from '@clerk/nextjs/server';
import {
  calculateCost,
  calculateFee,
  calculateQuantity,
} from '../model/calculateBuy';
import { placeBuyOrder } from './placeBuyOrder';

// 업비트 원화 마켓 최소 주문 금액과 같게 둔다.
const MIN_ORDER_AMOUNT = 5_000n;

// 매수 폼이 부르는 Server Action. 화면 쪽 일을 맡는다.
// 1. 로그인과 입력값 검사
// 2. 현재가를 가져와 주문에 필요한 숫자를 전부 계산
// 3. DB 기록은 placeBuyOrder에 맡기고, 결과를 사용자에게 보일 메시지로 바꾼다
//
// 숫자 단위 (전부 bigint, float 없음)
// - 원 단위 그대로:      userOrderAmount, fee, cost  (50,000원 = 50000n)
// - 1억분의 1 단위 정수: tradePrice, quantity        (1원 = 100000000n, 1개 = 100000000n)
export async function buyMarket(formData: FormData) {
  const { userId } = await auth();
  const amountText = formData.get('amount');

  if (!userId) return;
  if (typeof amountText !== 'string') throw new Error('금액 string 아님 에러');

  // 폼 값은 항상 문자열로 온다. 숫자만 있는지 확인한 뒤에 bigint로 바꾼다.
  if (!/^\d+$/.test(amountText)) {
    return { ok: false, message: '금액은 숫자로만 입력해 주세요' };
  }
  // 사용자가 입력한 주문 금액 (원). DB orders.amount에 들어가는 값.
  const userOrderAmount = BigInt(amountText);
  if (userOrderAmount < MIN_ORDER_AMOUNT) {
    return { ok: false, message: '최소 주문 금액은 5,000원입니다' };
  }

  // 업비트 응답의 trade_price는 JS number(float)라서 바로 계산에 쓰지 않는다.
  // toScaledPrice로 1억분의 1원 단위 bigint로 바꾼다. (0.00523원 같은 코인도 정수로 표현)
  const currentPrice = await getCurrentPrice();
  const tradePrice = toScaledPrice(currentPrice[0].trade_price);

  // 이번 주문에서 새로 계산하는 값들
  // cost:     현금에서 실제로 빠질 돈 = 주문 금액 + 수수료 (원)
  // fee:      주문 금액의 0.05%, 1원 미만 버림 (원)
  // quantity: 주문 금액으로 이 가격에 받는 코인 수 (1억분의 1개 단위)
  const cost = calculateCost(userOrderAmount);
  const fee = calculateFee(userOrderAmount);
  const quantity = calculateQuantity(userOrderAmount, tradePrice);

  // true: 매수 체결 (현금, 보유, 주문 기록이 한 번에 저장됨)
  // false: 잔액 부족 (아무것도 바뀌지 않음)
  // DB 오류가 나면 false가 아니라 에러가 던져지고 전부 취소된다.
  const isPlaced = await placeBuyOrder({
    userId,
    market: currentPrice[0].market, // 'KRW-BTC'처럼 업비트 마켓 이름
    price: tradePrice,
    amount: userOrderAmount,
    fee,
    cost,
    quantity,
  });

  if (!isPlaced) {
    return { ok: false, message: '잔액이 부족합니다' };
  }

  return { ok: true };
}
