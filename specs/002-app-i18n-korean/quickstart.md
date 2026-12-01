# 검증 안내: 제품 화면 다국어 지원

계약은 [contracts/i18n.md](contracts/i18n.md), 데이터는 [data-model.md](data-model.md)에 있다.

## 준비

```bash
pnpm install
```

## 1. 단위 테스트와 품질 게이트

```bash
pnpm exec vitest run scripts/i18n src/i18n
pnpm run ci:check
pnpm run test:ci
```

기대: 치환 규칙·런타임·명령의 테스트가 통과하고, 기존 테스트와 품질 게이트가 기준선과 같다.

## 2. 번역 상태

```bash
pnpm i18n:check
```

기대: 한국어의 번역됨 비율이 95% 이상이고 자리표시 오류가 0개다(SC-002).

## 3. 빌드

```bash
pnpm exec vite build
pnpm build:standalone
grep -rlE 'ub300\\uc2dc\\ubcf4\\ub4dc|대시보드' dist/client/assets | head -3   # 한국어 목록 조각이 있다
grep -rlE 'ub300\\uc2dc\\ubcf4\\ub4dc|대시보드' dist/server | wc -l           # 0
```

기대: 두 빌드가 성공한다. 한국어 목록은 클라이언트 조각에만 있다.

## 4. 화면(로그인 없는 로컬 모드)

```bash
pnpm exec playwright test -c tests/playwright.config.ts tests/i18n-korean.spec.ts
```

테스트가 확인하는 것:

- 쿠키가 없고 브라우저 언어가 영어면 메뉴가 영어다(SC-007).
- 브라우저 언어가 한국어면 첫 화면부터 메뉴가 한국어다(SC-004).
- 계정 메뉴에서 언어를 바꾸면 화면이 그 언어로 바뀌고, 다시 열어도 유지된다(SC-003).
- 한국어 상태에서 키워드 표의 데이터 값이 원래 글자다(SC-008).
- 한국어 상태에서 페이지 오류가 없다.

## 5. 원본 변경 대응

1. `src/client`의 아무 컴포넌트에 `<p>Brand new upstream sentence</p>`를 더한다.
2. `pnpm exec vite build`가 성공한다.
3. `pnpm i18n:check`가 그 문구를 미번역으로 보고한다(SC-006).
4. 변경을 되돌린다.

## 6. 주요 화면의 번역 비율(SC-001)

한국어 상태에서 주요 화면 10개를 열고, 화면에 보이는 문구 중 영어로 남은 것을 센다. 결과는 `verification.md`에 화면별로 적는다.
