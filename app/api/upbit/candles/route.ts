import { NextResponse } from 'next/server';
import { getDayCandles } from '@/shared/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const market = searchParams.get('market');
  const countParam = searchParams.get('count');

  if (!market) {
    return NextResponse.json({ error: 'market is required' }, { status: 400 });
  }

  const count = countParam ? Number(countParam) : 30;
  if (!Number.isInteger(count)) {
    return NextResponse.json(
      { error: 'count must be an integer between 1 and 200' },
      { status: 400 },
    );
  }

  if (count < 1 || count > 200) {
    return NextResponse.json(
      { error: 'count must be an integer between 1 and 200' },
      { status: 400 },
    );
  }

  const candles = await getDayCandles(market, count);
  return NextResponse.json(candles);
}
