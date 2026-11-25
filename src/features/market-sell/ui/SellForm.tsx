'use client';

import { KrwMarketData } from '@/entities/market';
import { useActionState } from 'react';
import { sellMarket } from '../api/sellMarket';

type SellFormProps = {
  market: KrwMarketData;
};

export default function SellForm({ market }: SellFormProps) {
  const [state, formAction, isPending] = useActionState(sellMarket, undefined);

  return (
    <form action={formAction}>
      <button name="rate" value={10} disabled={isPending}>
        10%
      </button>
      <button name="rate" value={25} disabled={isPending}>
        25%
      </button>
      <button name="rate" value={50} disabled={isPending}>
        50%
      </button>
      <button name="rate" value={100} disabled={isPending}>
        100%
      </button>
      <input type="hidden" name="market" value={market.market}></input>
      <div>{state?.ok ? '매도완료' : state?.message}</div>
    </form>
  );
}
