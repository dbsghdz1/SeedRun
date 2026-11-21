'use client';

import { useActionState } from 'react';
import { buyMarket } from '../api/buyMarket';

export default function BuyForm() {
  const [state, formAction, isPending] = useActionState(buyMarket, undefined);

  return (
    <form action={formAction}>
      <input name="amount" />
      <button disabled={isPending}>매수</button>
      <div>{state?.ok ? '매수완료' : state?.message}</div>
    </form>
  );
}
