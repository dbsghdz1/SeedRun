// 업비트 원화 마켓 시세를 정해진 시간 동안 받아 도착 시각과 함께 파일로 저장한다.
// 재생용 가짜 소켓이 이 파일을 같은 간격으로 다시 틀어서, 고치기 전후를 같은 입력으로 잰다.
// 실행: npx tsx scripts/record-upbit.mts [초, 기본 60]
import { mkdir, writeFile } from 'node:fs/promises';

const DURATION_MS = Number(process.argv[2] ?? 60) * 1000;
const OUT_DIR = 'recordings';
const OUT_FILE = `${OUT_DIR}/upbit-ticker.json`;

type Recorded = { t: number; data: unknown };

const res = await fetch('https://api.upbit.com/v1/market/all');
const markets: { market: string }[] = await res.json();
const codes = markets
  .map((item) => item.market)
  .filter((code) => code.startsWith('KRW-'));

const recorded: Recorded[] = [];
const socket = new WebSocket('wss://api.upbit.com/websocket/v1');
let start = 0;

socket.onopen = () => {
  // 구독을 보내는 순간을 0으로 둔다. 첫 SNAPSHOT 묶음이 t=0 근처에 몰린다.
  start = Date.now();
  socket.send(
    JSON.stringify([
      { ticket: crypto.randomUUID() },
      { type: 'ticker', codes },
    ]),
  );
  setTimeout(() => socket.close(), DURATION_MS);
};

socket.onmessage = async (event) => {
  const t = Date.now() - start;
  const data = JSON.parse(await (event.data as Blob).text());
  recorded.push({ t, data });
};

socket.onclose = async () => {
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(recorded));
  const snapshots = recorded.filter(
    (item) => (item.data as { stream_type?: string }).stream_type === 'SNAPSHOT',
  ).length;
  console.log(
    `${codes.length}개 마켓, ${recorded.length}개 메시지 (SNAPSHOT ${snapshots}, REALTIME ${recorded.length - snapshots}) → ${OUT_FILE}`,
  );
};
