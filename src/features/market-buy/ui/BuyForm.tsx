'use client';

import { useActionState } from 'react';
import { buyMarket } from '../api/buyMarket';
import type { KrwMarketData } from '@/entities/market';

type BuyFormProps = {
  market: KrwMarketData;
};

export default function BuyForm({ market }: BuyFormProps) {
  const [state, formAction, isPending] = useActionState(buyMarket, undefined);

  return (
    <form action={formAction}>
      <input name="amount" />
      <input type="hidden" name="market" value={market.market} />
      <button disabled={isPending}>{market.korean_name} 매수</button>
      <div>{state?.ok ? '매수완료' : state?.message}</div>
    </form>
  );
}
