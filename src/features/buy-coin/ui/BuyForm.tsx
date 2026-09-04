'use client';

import { useState, useTransition } from 'react';
import { buy } from '../api/buy';

type Props = {
  market: string;
};

export default function BuyForm({ market }: Props) {
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(true);
  const [pending, startTransition] = useTransition();

  function submit() {
    startTransition(async () => {
      const result = await buy(market, quantity);
      setOk(result.ok);
      setMessage(result.message);
      if (result.ok) setQuantity('');
    });
  }

  return (
    <div className="glass flex flex-col gap-3 p-5">
      <div className="text-sm font-bold text-text-primary">{market} 매수</div>

      <input
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        placeholder="수량 (예: 0.001)"
        inputMode="decimal"
        className="h-10 rounded-full border border-line-soft bg-surface-deep px-4 text-sm text-text-primary placeholder:text-text-tertiary"
      />

      <button
        onClick={submit}
        disabled={pending || quantity === ''}
        className="h-10 rounded-full bg-accent text-sm font-bold disabled:opacity-40"
      >
        {pending ? '주문 중…' : '매수'}
      </button>

      {message && (
        <div className={`text-sm ${ok ? 'text-rise' : 'text-fall'}`}>
          {message}
        </div>
      )}
    </div>
  );
}
