type Trend = {
  title: string;
  percent: string;
  fill: string;
  label: string;
};

const trends: Trend[] = [
  {
    title: '비트코인',
    percent: '74%',
    fill: 'w-[74%] bg-rise',
    label: 'text-rise',
  },
  {
    title: '이더리움',
    percent: '58%',
    fill: 'w-[58%] bg-accent',
    label: 'text-accent',
  },
  {
    title: '솔라나',
    percent: '42%',
    fill: 'w-[42%] bg-purple',
    label: 'text-purple',
  },
];

export default function InvestorTrendCard() {
  return (
    <section className="glass p-5">
      <header className="text-[20px] font-bold">국내 투자자 동향</header>
      <div className="text-[12px] text-text-tertiary">
        MyCryptoDiary 사용자들이 오늘 가장 많이 기록한 자산
      </div>

      {trends.map((trend) => (
        <div key={trend.title} className="flex mt-3 items-center gap-3">
          <div className="w-16 shrink-0">{trend.title}</div>
          <InvestorTrendStickGraph color={trend.fill} />
          <div className={`${trend.label} font-bold w-10 shrink-0 text-right`}>
            {trend.percent}
          </div>
        </div>
      ))}
    </section>
  );
}

function InvestorTrendStickGraph({ color }: { color: string }) {
  return (
    <div className="h-2 rounded-full bg-surface-deep flex-1">
      <div className={`h-2 rounded-full ${color}`}></div>
    </div>
  );
}
