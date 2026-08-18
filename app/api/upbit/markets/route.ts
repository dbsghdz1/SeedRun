import { NextResponse } from 'next/server';
import { getMarkets } from '@/shared/api/upbit';

export async function GET() {
  const markets = await getMarkets();
  return NextResponse.json(markets);
}
