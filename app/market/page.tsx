export default function MarketPage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="glass w-80 p-6">
        <p className="text-lg font-bold">글래스 카드 테스트</p>
        <p className="mt-1 text-sm text-text-secondary">
          반투명 유리처럼 보이면 성공이에요
        </p>
        <p className="mt-3 font-bold text-rise">+2.43%</p>
        <p className="font-bold text-fall">-0.82%</p>
      </div>
    </main>
  );
}