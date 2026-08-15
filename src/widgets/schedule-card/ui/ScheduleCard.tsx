type MainPlan = {
  time: string;
  title: string;
  subTitle: string;
};

const mainPlans: MainPlan[] = [
  {
    time: '오늘 7:30',
    title: '미국 발표',
    subTitle: '변동성 확대 가능',
  },
  {
    time: '내일 3:00',
    title: 'FOMC 의사록',
    subTitle: '달러 방향성 확인',
  },
  {
    time: '7월 12일',
    title: 'ETF 리밸런싱',
    subTitle: 'BTC 수급 체크',
  },
];
export default function ScheduleCard() {
  return (
    <section className="glass p-5">
      <header className="text-[20px] font-bold ">주요 일정</header>
      <div className="flex flex-col gap-2.5 mt-4">
        {mainPlans.map((mainPlan) => (
          <div key={mainPlan.title} className="flex gap-4 items-center">
            <p className="text-[12px] font-bold text-accent">{mainPlan.time}</p>
            <p className="text-[13px] font-bold text-text-primary">
              {mainPlan.title}
            </p>
            <p className="text-[12px] text-text-tertiary ml-auto">
              {mainPlan.subTitle}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
