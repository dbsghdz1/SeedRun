import { NextResponse } from 'next/server';
import { getTickers } from '@/shared/api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const markets = searchParams.get('markets');

  if (!markets) {
    return NextResponse.json({ error: 'markets is required' }, { status: 400 });
  }

  const tickers = await getTickers(markets.split(','));
  return NextResponse.json(tickers);
}
