import { diaries } from '@/data/diary/diaries';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#070a0f] text-[#f6f8fb]">
      <div className="mx-auto min-h-screen max-w-[1280px] px-16 py-4">
        <header className="flex h-14 items-center justify-between rounded-full border border-white/15 bg-[#121923]/70 px-6 backdrop-blur-xl">
          <Link href="/" className="text-sm font-bold leading-5 text-[#f6f8fb]">
            MyCryptoDiary
          </Link>

          <nav className="flex items-center gap-6 text-sm text-[#b7c0cc]">
            <Link href="/" className="hover:text-[#f6f8fb]">
              홈
            </Link>
            <Link href="/market" className="hover:text-[#f6f8fb]">
              마켓
            </Link>
            <Link href="/diary/new" className="hover:text-[#f6f8fb]">
              새 기록
            </Link>
            <Link href="/settings" className="hover:text-[#f6f8fb]">
              설정
            </Link>
          </nav>

          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-[#7e8998]">
            검색
          </div>
        </header>

        <section className="mt-10 flex items-start justify-between gap-10">
          <div>
            <h1 className="text-[28px] font-bold leading-10 text-[#f6f8fb]">
              투자를 더 쉽게 기록하고 판단하세요
            </h1>

            <p className="mt-1 text-sm leading-[22px] text-[#b7c0cc]">
              MyCryptoDiary는 암호화폐 투자 기록을 쉽고 빠르게 작성하고, 기록을
              기반으로 투자 판단을 내릴 수 있도록 도와주는 서비스입니다.
            </p>
          </div>

          <div className="flex h-[76px] w-[372px] items-center rounded-[24px] border border-white/10 bg-[#151c26]/70 px-4 backdrop-blur-xl">
            <div className="flex-1">
              <p className="text-[11px] text-[#7e8998]">BTC 도미넌스</p>
              <div className="mt-1 flex items-end gap-2">
                <p className="text-sm font-bold text-[#f6f8fb]">52.1%</p>
                <p className="text-[11px] font-bold text-[#ff5b6b]">+0.8%</p>
              </div>
            </div>

            <div className="flex-1">
              <p className="text-[11px] text-[#7e8998]">나스닥</p>
              <div className="mt-1 flex items-end gap-2">
                <p className="text-sm font-bold text-[#f6f8fb]">18,735</p>
                <p className="text-[11px] font-bold text-[#64a7ff]">-0.4%</p>
              </div>
            </div>

            <div className="flex-1">
              <p className="text-[11px] text-[#7e8998]">환율</p>
              <div className="mt-1 flex items-end gap-2">
                <p className="text-sm font-bold text-[#f6f8fb]">1,381원</p>
                <p className="text-[11px] font-bold text-[#ff5b6b]">+0.2%</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-[330px_354px_1fr] gap-4">
          <article className="h-[176px] rounded-[24px] border border-white/10 bg-[#151c26]/70 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#f6f8fb]">내 계좌</h2>

              <span className="rounded-full bg-[#16355c] px-4 py-1.5 text-xs font-bold text-[#8cc2ff]">
                실시간
              </span>
            </div>

            <p className="mt-2 text-[26px] font-bold leading-8 text-[#f6f8fb]">
              1,381,000원
            </p>

            <p className="text-[15px] font-bold text-[#64a7ff]">
              -1,234원 (-5.43%)
            </p>

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="min-w-0 text-xs text-[#7e8998]">
                연동 거래소 3곳 · 12분 전
              </p>
              <button className="shrink-0 rounded-full bg-[#4d96ff] px-4 py-1.5 text-xs font-bold text-[#f6f8fb]">
                계좌 보기
              </button>
            </div>
          </article>

          <article
            className="h-[176px] rounded-[24px] border border-white/10
  bg-[#151c26]/70 p-5 backdrop-blur-xl"
          >
            <h2 className="text-base font-bold text-[#f6f8fb]">관심 종목</h2>

            <div className="mt-2 flex items-start justify-between">
              <div>
                <p className="text-[22px] font-bold leading-[30px] text-[#f6f8fb]">
                  비트코인
                </p>
                <p className="text-xs text-[#7e8998]">BTC/KRW</p>
              </div>

              <div className="text-right">
                <p className="text-[22px] font-bold leading-[30px] text-[#f6f8fb]">
                  92,481,000원
                </p>
                <p className="text-sm font-bold text-[#ff5b6b]">+2.43%</p>
              </div>
            </div>

            <div className="mt-2 h-9 rounded-xl bg-[#ff5b6b]/15">
              <div className="h-full rounded-xl border-b-2 border-[#ff5b6b]" />
            </div>
          </article>

          <article className="h-[176px] rounded-[24px] border border-white/10 bg-[#151c26]/70 p-5 backdrop-blur-xl">
            <h2 className="text-base font-bold text-[#f6f8fb]">오늘의 기록</h2>

            <div className="mt-2 flex h-[30px] items-center justify-between">
              <p className="text-sm text-[#b7c0cc]">매수 이유가 명확한 거래</p>
              <p className="text-[30px] font-bold text-[#4d96ff]">3건</p>
            </div>

            <div className="mt-2 border-t border-white/10" />

            <div className="mt-1 text-[13px]">
              <div className="flex h-[18px] items-center justify-between">
                <p className="text-[#b7c0cc]">
                  <span className="mr-2 text-[#ff5b6b]">●</span>
                  손절 원칙 준수
                </p>
                <p className="font-bold text-[#ff5b6b]">86%</p>
              </div>

              <div className="flex h-[18px] items-center justify-between">
                <p className="text-[#b7c0cc]">
                  <span className="mr-2 text-[#ffb84d]">●</span>
                  감정 매매 경고
                </p>
                <p className="font-bold text-[#ffb84d]">1회</p>
              </div>

              <div className="flex h-[18px] items-center justify-between">
                <p className="text-[#b7c0cc]">
                  <span className="mr-2 text-[#4d96ff]">●</span>
                  복기 완료
                </p>
                <p className="font-bold text-[#4d96ff]">7개</p>
              </div>
            </div>
          </article>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold text-[#f6f8fb]">거래 일기</h2>

          <div className="mt-3 flex flex-col gap-3">
            {diaries.map((diary) => (
              <div
                key={diary.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#151c26]/70 p-4"
              >
                <div>
                  <p className="font-bold text-[#f6f8fb]">{diary.name}</p>
                  <p className="mt-1 text-xs text-[#7e8998]">{diary.symbol}</p>
                </div>
                <div className="text-right">
                  <p
                    className={
                      diary.pnl >= 0
                        ? 'font-bold text-[#ff5b6b]'
                        : 'font-bold text-[#64a7ff]'
                    }
                  >
                    {diary.pnl >= 0 ? '+' : ''}
                    {diary.pnl.toLocaleString()}원
                  </p>
                  <p className="mt-1 text-xs text-[#7e8998]">
                    {diary.createdAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
