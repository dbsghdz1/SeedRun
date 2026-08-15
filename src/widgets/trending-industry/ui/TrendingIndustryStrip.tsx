type TrendIndustry = {
  title: string;
  value: string;
};

const trendIndustries: TrendIndustry[] = [
  {
    title: 'AI 반도체',
    value: '+4.8%',
  },
  {
    title: '비트코인 ETF',
    value: '+3.1%',
  },
  {
    title: '스테이블코인',
    value: '+1.9%',
  },
  {
    title: 'Layer 2',
    value: '-0.6%',
  },
  {
    title: '전기차',
    value: '+0.7%',
  },
];

export default function TrendingIndustryStrip() {
  return (
    <section className="glass-pill flex h-12 items-center gap-6 px-6">
      <div className="shrink-0 font-bold">지금 뜨는 산업</div>
      <div className="flex flex-1 items-center justify-between">
        {trendIndustries.map((industry) => (
          <TrendIndustryCapsule
            key={industry.title}
            value={industry.value}
            title={industry.title}
          ></TrendIndustryCapsule>
        ))}
      </div>
    </section>
  );
}

function TrendIndustryCapsule({
  value,
  title,
}: {
  value: string;
  title: string;
}) {
  const tone = value.startsWith('-') ? 'text-fall' : 'text-rise';
  return (
    <div className="flex items-center gap-2 rounded-full border border-line-soft px-4 py-1.5 text-sm">
      <div className={`${tone}`}>●</div>
      <div className="font-bold">{title}</div>
      <div className={`font-bold ${tone}`}>{value}</div>
    </div>
  );
}
