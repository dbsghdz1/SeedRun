import { defineConfig } from 'steiger';
import fsd from '@feature-sliced/steiger-plugin';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // Next.js App Router와 폴더명이 충돌해 FSD 공식 가이드대로 `_app` / `_pages`를 쓴다.
      // https://feature-sliced.design/docs/guides/tech/with-nextjs
      'fsd/typo-in-layer-name': 'off',
      // 위젯 대부분이 아직 홈에서만 쓰여 "합치라"고 나오지만, header는 전 페이지,
      // market-board는 코인 상세(D10)에서 재사용 예정. 페이지가 늘면 자연히 해소된다.
      'fsd/insignificant-slice': 'off',
    },
  },
  {
    files: ['./src/_app/**'],
    rules: {
      // steiger 0.6.0 버그: getLayers는 `_` 접두사를 벗겨 app 계층으로 인식하지만
      // isSliced는 basename 그대로 비교해 `_app`을 슬라이스 있는 계층으로 취급한다.
      // 그 결과 `_app/fonts/`가 "세그먼트 없는 슬라이스"로 잡힌다.
      'fsd/no-segmentless-slices': 'off',
    },
  },
]);
