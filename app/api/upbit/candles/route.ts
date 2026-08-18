import { NextResponse } from 'next/server';
import { getDayCandles } from '@/shared/api/upbit';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const market = searchParams.get('market');
  const countParam = searchParams.get('count');

  if (!market) {
    return NextResponse.json({ error: 'market is required ' }, { status: 400 });
  }

  const count = countParam ? Number(countParam) : 30;

  const candles = await getDayCandles(market, count);
  return NextResponse.json(candles);
}
