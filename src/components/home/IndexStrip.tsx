const indices = [
  { label: 'BTC 도미넌스', value: '52.1%', change: '+0.8%' },
  { label: '나스닥', value: '18,735', change: '-0.4%' },
  { label: '환율', value: '1,381원', change: '+0.2%' },
];

export default function IndexStrip() {
  return (
    <section className="flex glass px-5 py-3.5 w-93 shrink-0">
      {indices.map((indice) => (
        <div key={indice.label} className="flex-1">
          <p className="text-[11px] text-text-tertiary">{indice.label}</p>
          <div className="flex gap-2 mt-1 items-end">
            <p className="text-sm font-bold">{indice.value}</p>
            <p
              className={`text-[11px] font-bold ${indice.change.startsWith('-') ? 'text-fall' : 'text-rise'}`}
            >
              {indice.change}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
