// 측정할 페이지 안에서 도는 코드다. 페이지의 어떤 스크립트보다 먼저 실행된다.
// measure-market-list.mts가 이 파일 앞에 window.__MEASURE_CONFIG__를 붙여 크롬에 넣는다.
// 하는 일은 세 가지다.
//   1. 업비트 WebSocket을 가짜로 바꿔, 녹화한 메시지를 녹화한 시각 그대로 다시 튼다.
//   2. React가 화면을 고칠 때마다(커밋) 걸린 시간과 다시 그린 목록 줄 수를 적는다.
//   3. 키를 누른 뒤 화면이 다시 그려질 때까지 걸린 시간을 적는다.
(() => {
  // { messages: [도착 시각 ms, 마켓 코드, 메시지 JSON 문자열][], walkFibers: boolean }
  const config = window.__MEASURE_CONFIG__;

  const result = {
    subscriptions: 0, // 목록 소켓이 구독을 보낸 횟수. 1이 아니면 재연결이 일어난 것이다
    subscribedAt: null, // 목록 소켓이 구독을 보낸 시각. 재생의 0초
    delivered: 0, // 목록 소켓에 넘긴 메시지 수
    commits: [], // { at, duration?, rows?, components? }
    events: [], // 브라우저가 잰 입력 이벤트 시간 (Event Timing)
    keyToPaint: [], // 키를 누른 순간부터 다음 화면이 그려진 직후까지 ms
    // 아래는 이슈 #22 측정용으로 더한 필드다.
    sockets: [], // 만들어진 업비트 소켓마다 { createdAt, codes }. 길이가 열린 소켓 수
    firstPaintAt: null, // first-paint 시각
    fcpAt: null, // first-contentful-paint 시각
    firstMessageAt: null, // 어느 소켓이든 첫 메시지를 앱에 넘긴 시각
    firstCommitAfterMessageAt: null, // 그 뒤 첫 React 커밋 시각
  };
  window.__MEASURE_RESULT__ = result;

  // 1. 가짜 소켓 ------------------------------------------------------------

  const RealWebSocket = window.WebSocket;

  class ReplaySocket {
    constructor() {
      this.readyState = 0;
      this.timers = [];
      this.entry = { createdAt: performance.now(), codes: 0 };
      result.sockets.push(this.entry);
      this.onopen = null;
      this.onmessage = null;
      this.onclose = null;
      this.onerror = null;
      setTimeout(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1;
        this.onopen?.(new Event('open'));
      }, 0);
    }

    // 구독 요청을 받는 순간을 0초로 두고, 구독한 코드의 메시지만 녹화 시각에 맞춰 예약한다.
    send(text) {
      const request = JSON.parse(text);
      const codes = new Set(request.find((part) => part.codes)?.codes ?? []);
      // 코인 하나만 구독하는 소켓은 가운데 칸의 현재가다. 목록 소켓만 센다.
      const isList = codes.size > 1;
      this.entry.codes = codes.size;
      if (isList) {
        result.subscriptions += 1;
        result.subscribedAt = performance.now();
      }

      for (const [t, code, json] of config.messages) {
        if (!codes.has(code)) continue;
        const timer = setTimeout(() => {
          if (isList) result.delivered += 1;
          if (result.firstMessageAt === null) {
            result.firstMessageAt = performance.now();
          }
          // 업비트는 글자가 아니라 바이너리로 보낸다. 앱 코드가 event.data.text()를 부른다.
          this.onmessage?.({ data: new Blob([json]) });
        }, t);
        this.timers.push(timer);
      }
    }

    close() {
      this.readyState = 3;
      this.timers.forEach(clearTimeout);
      this.onclose?.(new Event('close'));
    }
  }

  window.WebSocket = function (url, protocols) {
    return String(url).includes('api.upbit.com')
      ? new ReplaySocket()
      : new RealWebSocket(url, protocols);
  };
  window.WebSocket.prototype = RealWebSocket.prototype;
  Object.assign(window.WebSocket, {
    CONNECTING: 0,
    OPEN: 1,
    CLOSING: 2,
    CLOSED: 3,
  });

  // 2. React 커밋 기록 ------------------------------------------------------
  // React는 시작할 때 이 전역 객체가 있으면 자기를 등록하고, 커밋할 때마다 알려 준다.
  // React DevTools 확장이 쓰는 것과 같은 통로다.

  const PERFORMED_WORK = 1; // 이번 커밋에서 이 컴포넌트 함수가 실제로 실행됐다는 표시
  const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15]); // 함수, 클래스, forwardRef, memo 두 종류
  const HOST_COMPONENT = 5; // <a>, <div> 같은 DOM 요소

  // 목록 줄 하나는 ?market= 주소로 가는 <a> 하나다.
  // 줄을 컴포넌트로 빼든 안 빼든 이 <a>는 그대로라서, 단계를 바꿔도 같은 기준으로 셀 수 있다.
  function isRow(fiber) {
    return (
      fiber.tag === HOST_COMPONENT &&
      fiber.type === 'a' &&
      String(fiber.memoizedProps.href ?? '').includes('market=')
    );
  }

  // 이번 커밋에서 다시 그린 컴포넌트와 목록 줄을 센다.
  // 부모가 건너뛴 가지는 자식 포인터가 이전과 같으므로 내려가지 않는다.
  function countRendered(root) {
    let components = 0;
    let rows = 0;
    const stack = [root.current];

    while (stack.length > 0) {
      const fiber = stack.pop();
      const previous = fiber.alternate;

      if (COMPONENT_TAGS.has(fiber.tag) && fiber.flags & PERFORMED_WORK) {
        components += 1;
      }
      if (
        isRow(fiber) &&
        (previous === null || previous.memoizedProps !== fiber.memoizedProps)
      ) {
        rows += 1;
      }
      if (previous === null || fiber.child !== previous.child) {
        for (let child = fiber.child; child !== null; child = child.sibling) {
          stack.push(child);
        }
      }
    }

    return { components, rows };
  }

  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    isDisabled: false,
    renderers: new Map(),
    checkDCE() {},
    inject(renderer) {
      const id = this.renderers.size + 1;
      this.renderers.set(id, renderer);
      return id;
    },
    onCommitFiberRoot(_id, root) {
      // Next가 그리는 화면만 센다. 로그인 위젯처럼 따로 붙는 React는 뺀다.
      if (root.containerInfo !== document) return;

      const commit = { at: performance.now() };
      if (
        result.firstMessageAt !== null &&
        result.firstCommitAfterMessageAt === null
      ) {
        result.firstCommitAfterMessageAt = commit.at;
      }
      // 프로파일링 빌드에서만 있는 값이다. 이번 커밋의 렌더 단계에 든 시간.
      const duration = root.current.actualDuration;
      if (typeof duration === 'number') commit.duration = duration;
      if (config.walkFibers) Object.assign(commit, countRendered(root));
      result.commits.push(commit);
    },
    onPostCommitFiberRoot() {},
    onCommitFiberUnmount() {},
  };

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === 'first-paint') result.firstPaintAt = entry.startTime;
      if (entry.name === 'first-contentful-paint') {
        result.fcpAt = entry.startTime;
      }
    }
  }).observe({ type: 'paint', buffered: true });

  // 3. 입력 지연 ------------------------------------------------------------

  // 브라우저가 직접 잰 값. INP 계산에 쓴다. 16ms보다 짧은 입력은 보고되지 않는다.
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.interactionId) continue;
      result.events.push({
        id: entry.interactionId,
        name: entry.name,
        duration: entry.duration,
      });
    }
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });

  // 위 값은 8ms 단위로 뭉개지므로, 같은 구간을 직접 한 번 더 잰다.
  // 키를 누른 시각부터, 글자가 들어간 뒤 첫 화면이 그려진 직후까지다.
  let pressedAt = 0;
  window.addEventListener(
    'keydown',
    (event) => {
      pressedAt = event.timeStamp;
    },
    true,
  );
  window.addEventListener(
    'input',
    () => {
      const start = pressedAt;
      requestAnimationFrame(() => {
        // rAF는 그리기 직전에 불린다. 메시지 하나를 보내 그리기가 끝난 뒤에 받는다.
        const channel = new MessageChannel();
        channel.port1.onmessage = () => {
          result.keyToPaint.push(performance.now() - start);
        };
        channel.port2.postMessage(null);
      });
    },
    true,
  );
})();
