// 마켓 목록의 렌더링 성능을 잰다. 고치기 전과 후를 같은 입력으로 비교하려는 것이다.
// 프로덕션 빌드를 띄우고, 크롬에 녹화한 업비트 메시지를 다시 틀어 주면서 두 번 잰다.
//   1회차: 가만히 두고 React 커밋 수, 커밋 시간, 커밋마다 다시 그린 줄 수를 잰다.
//   2회차: 검색 칸에 글자를 치면서 입력 지연을 잰다.
// 결과는 measurements/<이름>.json에 남고, before가 있으면 나란히 보여 준다.
//
// 실행: npm run measure -- <이름> [--seconds 30] [--cpu 4] [--no-build] [--against before]
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    seconds: { type: 'string', default: '30' },
    cpu: { type: 'string', default: '4' },
    'no-build': { type: 'boolean', default: false },
    against: { type: 'string', default: 'before' },
  },
});

const LABEL = positionals[0];
if (!LABEL) {
  console.error('이름이 필요하다. 예: npm run measure -- step1');
  process.exit(1);
}

const SECONDS = Number(flags.seconds);
const CPU_SLOWDOWN = Number(flags.cpu); // 4면 CPU를 4배 느리게. 보급형 기기를 흉내 낸다
const PORT = Number(process.env.MEASURE_PORT ?? 3100);
const PAGE_URL = `http://localhost:${PORT}/?market=KRW-BTC`;
const CHROME_PATH =
  process.env.CHROME_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const NEXT_BIN = 'node_modules/next/dist/bin/next';
const OUT_DIR = 'measurements';

// 2회차에서 칠 글자. btc를 치고 다 지우기를 되풀이한다.
// 다 지우는 순간 목록이 전부 다시 나타나서 가장 무거운 입력이 된다.
const TYPING_START_MS = 3000;
const TYPING_GAP_MS = 400;
type Key = {
  key: string;
  code: string;
  windowsVirtualKeyCode: number;
  text?: string;
  commands?: string[];
};
const BACKSPACE: Key = {
  key: 'Backspace',
  code: 'Backspace',
  windowsVirtualKeyCode: 8,
  commands: ['deleteBackward'],
};
const KEY_CYCLE: Key[] = [
  { key: 'b', code: 'KeyB', windowsVirtualKeyCode: 66, text: 'b' },
  { key: 't', code: 'KeyT', windowsVirtualKeyCode: 84, text: 't' },
  { key: 'c', code: 'KeyC', windowsVirtualKeyCode: 67, text: 'c' },
  BACKSPACE,
  BACKSPACE,
  BACKSPACE,
];

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

// 크롬 DevTools 프로토콜 -------------------------------------------------------
// 크롬은 WebSocket으로 { id, method, params }를 받고 같은 id로 답한다.
// 탭 하나에 붙으면 sessionId를 주고, 그 뒤 명령에 sessionId를 실어 그 탭에 보낸다.

type Pending = {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
};

class Cdp {
  private nextId = 1;
  private pending = new Map<number, Pending>();

  constructor(private socket: WebSocket) {
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data));
      const waiter = this.pending.get(message.id);
      if (!waiter) return; // 답이 아니라 크롬이 알려 주는 이벤트. 쓰지 않는다
      this.pending.delete(message.id);
      if (message.error) waiter.reject(new Error(message.error.message));
      else waiter.resolve(message.result);
    });
  }

  send<T = unknown>(
    method: string,
    params: object = {},
    sessionId?: string,
  ): Promise<T> {
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
      });
      this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
}

async function launchChrome() {
  const profileDir = await mkdtemp(join(tmpdir(), 'measure-chrome-'));
  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      // 화면에 안 보이는 창이라고 타이머를 늦추지 않게 한다.
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  // 크롬이 고른 디버깅 주소는 stderr 한 줄로 나온다.
  const debugUrl = await new Promise<string>((resolve, reject) => {
    let output = '';
    chrome.stderr.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    chrome.on('exit', () => reject(new Error(`크롬이 꺼졌다:\n${output}`)));
    setTimeout(() => reject(new Error('크롬이 15초 안에 뜨지 않았다')), 15000);
  });

  const socket = new WebSocket(debugUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', reject);
  });

  return { chrome, cdp: new Cdp(socket), profileDir };
}

// 한 번 재기 -------------------------------------------------------------------

type Commit = {
  at: number;
  duration?: number;
  rows?: number;
  components?: number;
};
type ProbeResult = {
  subscriptions: number;
  subscribedAt: number;
  delivered: number;
  commits: Commit[];
  events: { id: number; name: string; duration: number }[];
  keyToPaint: number[];
  sockets?: { createdAt: number; codes: number }[];
  firstPaintAt?: number | null;
  fcpAt?: number | null;
  firstMessageAt?: number | null;
  firstCommitAfterMessageAt?: number | null;
};
type Message = [t: number, code: string, json: string];

async function runPass(
  cdp: Cdp,
  probeSource: string,
  messages: Message[],
  mode: { walkFibers: boolean; typing: boolean },
) {
  const { targetId } = await cdp.send<{ targetId: string }>(
    'Target.createTarget',
    { url: 'about:blank' },
  );
  const { sessionId } = await cdp.send<{ sessionId: string }>(
    'Target.attachToTarget',
    { targetId, flatten: true },
  );
  const send = <T = unknown,>(method: string, params: object = {}) =>
    cdp.send<T>(method, params, sessionId);

  const evaluate = async <T,>(expression: string) => {
    const { result, exceptionDetails } = await send<{
      result: { value: T };
      exceptionDetails?: { text: string };
    }>('Runtime.evaluate', { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.text);
    return result.value;
  };

  // 스크립트 실행에 쓴 시간(초)을 크롬에게 묻는다.
  const scriptSeconds = async () => {
    const { metrics } = await send<{
      metrics: { name: string; value: number }[];
    }>('Performance.getMetrics');
    return metrics.find((metric) => metric.name === 'ScriptDuration')!.value;
  };

  await send('Page.enable');
  await send('Performance.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });

  const config = { messages, walkFibers: mode.walkFibers };
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.__MEASURE_CONFIG__ = ${JSON.stringify(config)};\n${probeSource}`,
  });
  await send('Page.navigate', { url: PAGE_URL });

  // 목록 소켓이 구독을 보낼 때까지 기다린다. 그 순간이 재생의 0초다.
  const deadline = Date.now() + 60_000;
  while (
    !(await evaluate<boolean>(
      'typeof window.__MEASURE_RESULT__?.subscribedAt === "number"',
    ))
  ) {
    if (Date.now() > deadline) {
      throw new Error('60초 안에 목록 소켓이 구독을 보내지 않았다');
    }
    await sleep(100);
  }
  const startedAt = Date.now();
  const scriptBefore = await scriptSeconds();

  let keysPressed = 0;
  if (mode.typing) {
    await evaluate('document.querySelector("input").focus()');
    await sleep(TYPING_START_MS);
    while (Date.now() - startedAt < SECONDS * 1000 - 1000) {
      const key = KEY_CYCLE[keysPressed % KEY_CYCLE.length];
      await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
      await send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: key.key,
        code: key.code,
        windowsVirtualKeyCode: key.windowsVirtualKeyCode,
      });
      keysPressed += 1;
      await sleep(TYPING_GAP_MS);
    }
  }

  // 재생이 끝날 때까지 기다린다. 페이지 안의 시계로 확인한다.
  while (
    (await evaluate<number>(
      'performance.now() - window.__MEASURE_RESULT__.subscribedAt',
    )) <
    SECONDS * 1000 + 500
  ) {
    await sleep(200);
  }

  const scriptMs = ((await scriptSeconds()) - scriptBefore) * 1000;
  const probe: ProbeResult = JSON.parse(
    await evaluate<string>('JSON.stringify(window.__MEASURE_RESULT__)'),
  );
  await cdp.send('Target.closeTarget', { targetId });

  if (probe.keyToPaint.length !== keysPressed) {
    throw new Error(
      `키를 ${keysPressed}번 눌렀는데 검색 칸에는 ${probe.keyToPaint.length}번 들어갔다`,
    );
  }
  if (probe.subscriptions !== 1) {
    throw new Error(
      `목록 소켓이 구독을 ${probe.subscriptions}번 보냈다. 재연결이 일어나 같은 입력이 아니다`,
    );
  }
  return { probe, scriptMs, keysPressed };
}

// 숫자 정리 --------------------------------------------------------------------

const round = (value: number, digits = 1) => Number(value.toFixed(digits));

function percentile(values: number[], p: number) {
  if (values.length === 0) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const index = Math.max(0, Math.ceil(p * sorted.length) - 1);
  return round(sorted[index], 2);
}

// 재생 구간 안의 커밋만 남긴다. 그 전의 커밋은 첫 화면을 붙이는 과정이다.
function commitsInWindow(probe: ProbeResult) {
  const end = probe.subscribedAt + SECONDS * 1000;
  return probe.commits.filter(
    (commit) => commit.at >= probe.subscribedAt && commit.at <= end,
  );
}

// INP: 입력 하나마다 가장 긴 이벤트 시간을 잡고, 그중 가장 나쁜 값을 고른다.
// 입력이 50번을 넘을 때마다 가장 나쁜 값 하나씩을 튀는 값으로 보고 버린다.
function calculateInp(events: ProbeResult['events']) {
  const worstById = new Map<number, number>();
  for (const event of events) {
    worstById.set(
      event.id,
      Math.max(worstById.get(event.id) ?? 0, event.duration),
    );
  }
  const sorted = [...worstById.values()].toSorted((a, b) => b - a);
  if (sorted.length === 0) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length / 50))];
}

type Summary = Record<string, number | null>;

// [결과 파일의 칸 이름, 화면에 보일 이름, 단위]
const ROWS: [key: string, title: string, unit: string][] = [
  ['commitsPerSecond', '초당 커밋 수', '번'],
  ['rowsPerCommit', '커밋당 다시 그린 줄 수(중앙값)', '줄'],
  ['componentsPerCommit', '커밋당 다시 실행한 컴포넌트 수(중앙값)', '개'],
  ['commitMsP50', '커밋 시간 중앙값', 'ms'],
  ['commitMsP95', '커밋 시간 상위 5%', 'ms'],
  ['commitMsMax', '커밋 시간 최대', 'ms'],
  ['commitMsTotal', '커밋 시간 합계', 'ms'],
  ['inpMs', '입력 지연 INP', 'ms'],
  ['keyToPaintMsP50', '키 입력에서 화면까지 중앙값', 'ms'],
  ['keyToPaintMsP95', '키 입력에서 화면까지 상위 5%', 'ms'],
  ['scriptMsWhileTyping', '스크립트 실행 시간 합계(2회차)', 'ms'],
];

function printSummary(summary: Summary, baseline?: Summary) {
  for (const [key, title, unit] of ROWS) {
    const now = summary[key];
    const text = now === null ? '없음' : `${now.toLocaleString()}${unit}`;
    const before = baseline?.[key];
    if (before === undefined || before === null || now === null) {
      console.log(`  ${title}: ${text}`);
      continue;
    }
    const change =
      before === 0 ? '' : ` (${round(((now - before) / before) * 100)}%)`;
    console.log(
      `  ${title}: ${before.toLocaleString()}${unit} → ${text}${change}`,
    );
  }
}

// 실행 -------------------------------------------------------------------------

const recorded: { t: number; data: { code: string } }[] = JSON.parse(
  await readFile('recordings/upbit-ticker.json', 'utf8'),
);
const messages: Message[] = recorded
  .filter((item) => item.t <= SECONDS * 1000)
  .map((item) => [item.t, item.data.code, JSON.stringify(item.data)]);
const probeSource = await readFile('scripts/measure-probe.js', 'utf8');

if (!flags['no-build']) {
  console.log('프로덕션 빌드 중 (React 프로파일링 포함)');
  execFileSync(process.execPath, [NEXT_BIN, 'build', '--profile'], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}

const server = spawn(
  process.execPath,
  [NEXT_BIN, 'start', '-p', String(PORT)],
  { stdio: ['ignore', 'ignore', 'inherit'] },
);
let chromeProcess: ReturnType<typeof spawn> | undefined;
let chromeProfileDir: string | undefined;

try {
  // 서버가 첫 화면을 내줄 때까지 기다린다.
  for (let attempt = 0; ; attempt += 1) {
    const ok = await fetch(PAGE_URL).then(
      (res) => res.ok,
      () => false,
    );
    if (ok) break;
    if (attempt > 100) throw new Error(`서버가 뜨지 않았다: ${PAGE_URL}`);
    await sleep(300);
  }

  const { chrome, cdp, profileDir } = await launchChrome();
  chromeProcess = chrome;
  chromeProfileDir = profileDir;
  const { product } = await cdp.send<{ product: string }>('Browser.getVersion');

  console.log(`1회차: 가만히 두고 ${SECONDS}초 재생`);
  const idle = await runPass(cdp, probeSource, messages, {
    walkFibers: true,
    typing: false,
  });
  console.log(`2회차: 검색 칸에 글자를 치면서 ${SECONDS}초 재생`);
  const typing = await runPass(cdp, probeSource, messages, {
    walkFibers: false,
    typing: true,
  });

  const commits = commitsInWindow(idle.probe);
  const durations = commits.flatMap((commit) =>
    commit.duration === undefined ? [] : [commit.duration],
  );
  const summary: Summary = {
    commitsPerSecond: round(commits.length / SECONDS),
    // 현재가 칸만 바뀌는 커밋이 섞여 있어서 평균이 아니라 중앙값을 쓴다.
    rowsPerCommit: percentile(
      commits.map((commit) => commit.rows ?? 0),
      0.5,
    ),
    componentsPerCommit: percentile(
      commits.map((commit) => commit.components ?? 0),
      0.5,
    ),
    commitMsP50: percentile(durations, 0.5),
    commitMsP95: percentile(durations, 0.95),
    commitMsMax: percentile(durations, 1),
    commitMsTotal:
      durations.length === 0
        ? null
        : round(durations.reduce((sum, ms) => sum + ms, 0)),
    inpMs: calculateInp(typing.probe.events),
    keyToPaintMsP50: percentile(typing.probe.keyToPaint, 0.5),
    keyToPaintMsP95: percentile(typing.probe.keyToPaint, 0.95),
    scriptMsWhileTyping: round(typing.scriptMs),
  };

  const git = (...args: string[]) =>
    execFileSync('git', args, { encoding: 'utf8' }).trim();
  const output = {
    label: LABEL,
    measuredAt: new Date().toISOString(),
    conditions: {
      commit: git('rev-parse', '--short', 'HEAD'),
      uncommittedSrcChanges: git('status', '--porcelain', 'src', 'app') !== '',
      seconds: SECONDS,
      cpuSlowdown: CPU_SLOWDOWN,
      browser: product,
      build: 'next build --profile, next start',
      url: PAGE_URL,
    },
    counts: {
      replayedMessages: idle.probe.delivered,
      commits: commits.length,
      keysPressed: typing.keysPressed,
      keysSlowerThan16ms: new Set(typing.probe.events.map((e) => e.id)).size,
    },
    summary,
    // 이슈 #22 측정용. 소켓 수와 첫 값이 화면에 닿을 때까지의 시각(페이지 시계 ms)
    sockets: {
      opened: idle.probe.sockets?.length ?? null,
      list: idle.probe.sockets ?? null,
      firstPaintAt: idle.probe.firstPaintAt ?? null,
      fcpAt: idle.probe.fcpAt ?? null,
      firstMessageAt: idle.probe.firstMessageAt ?? null,
      firstCommitAfterMessageAt: idle.probe.firstCommitAfterMessageAt ?? null,
    },
    raw: {
      commitMs: durations.map((ms) => round(ms, 2)),
      rowsPerCommit: commits.map((commit) => commit.rows ?? 0),
      keyToPaintMs: typing.probe.keyToPaint.map((ms) => round(ms, 2)),
    },
  };

  await mkdir(OUT_DIR, { recursive: true });
  const outFile = `${OUT_DIR}/${LABEL}.json`;
  await writeFile(outFile, JSON.stringify(output, null, 2) + '\n');

  console.log(
    `\n${LABEL} (${output.conditions.commit}, ${SECONDS}초, CPU ${CPU_SLOWDOWN}배 느리게)`,
  );
  console.log(
    `  재생한 메시지 ${output.counts.replayedMessages}개, 커밋 ${output.counts.commits}번, 누른 키 ${output.counts.keysPressed}번`,
  );
  if (durations.length === 0) {
    console.log(
      '  커밋 시간이 없다. 프로파일링 빌드가 아니다 (--no-build면 먼저 빌드할 것)',
    );
  }

  const baselineFile = `${OUT_DIR}/${flags.against}.json`;
  if (LABEL !== flags.against && existsSync(baselineFile)) {
    const baseline = JSON.parse(await readFile(baselineFile, 'utf8'));
    const same =
      baseline.conditions.seconds === SECONDS &&
      baseline.conditions.cpuSlowdown === CPU_SLOWDOWN;
    console.log(
      same
        ? `  ${flags.against} → ${LABEL}`
        : `  ${flags.against}와 조건(초, CPU)이 달라 비교하면 안 된다`,
    );
    printSummary(summary, same ? baseline.summary : undefined);
  } else {
    printSummary(summary);
  }
  console.log(`\n저장: ${outFile}`);
} finally {
  chromeProcess?.kill();
  server.kill();
  if (chromeProfileDir) {
    await rm(chromeProfileDir, { recursive: true, force: true }).catch(
      () => {},
    );
  }
}
process.exit(0);
