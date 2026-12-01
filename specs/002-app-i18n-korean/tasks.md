# Tasks: 제품 화면 다국어 지원과 한국어

**Input**: Design documents from `specs/002-app-i18n-korean/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/i18n.md, quickstart.md

**Tests**: 구현 규율에 따라 동작이 있는 과제는 실패하는 테스트를 먼저 쓴다. 번역 목록과 문서는 해당 없음이다.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 서로 다른 파일을 다루고 선행 과제가 끝나 있어서 병렬로 할 수 있다.
- **[Story]**: spec.md의 사용자 이야기(US1~US4).

## Phase 1: Setup

- [x] T001 기준선을 측정한다. `pnpm run ci:check`, `pnpm run test:ci`, `pnpm exec vite build`의 결과를 `specs/002-app-i18n-korean/verification.md`에 적는다
- [x] T002 `magic-string`을 devDependency로 더한다(`package.json`, `pnpm-lock.yaml`)

## Phase 2: Foundational (분석기와 플러그인)

**완료 조건**: 플러그인을 켠 영어 상태의 빌드가 성공하고 기존 테스트가 기준선과 같다.

- [x] T003 판별 설정을 만든다. `scripts/i18n/config.ts`에 대상·제외 경로, `attributes`, `properties`, `sinks`, `names`, `skipElements`, `extraFiles`, `extraStrings`를 둔다(contracts/i18n.md 1·2절)
- [x] T004 `scripts/i18n/analyze.test.ts`에 R1·R2(JSX 문구, 공백 규칙, 엔티티, 섞인 자식, 제외 요소)의 실패하는 테스트를 쓰고 `scripts/i18n/analyze.ts`로 통과시킨다
- [x] T005 같은 파일에 R3~R8(속성, 객체 속성, sink, 결과 위치, 템플릿, 예외 문구)과 "치환하지 않는 것"의 테스트를 쓰고 통과시킨다
- [x] T006 같은 파일에 import 삽입(쓰인 이름만, 지시문 뒤, 치환이 없으면 원본 그대로)과 소스맵의 테스트를 쓰고 통과시킨다
- [x] T007 `scripts/i18n/vite-plugin-i18n.ts`를 만든다. 대상 파일 판정(쿼리 무시), `analyze` 호출, 분석 실패 시 경고 뒤 원본 반환. `vite.config.ts`의 `plugins` 맨 앞에 등록한다
- [x] T008 임시 런타임 없이 빌드가 되도록 T009와 함께 진행하고, `pnpm exec vite build`와 `pnpm run test:ci`가 통과하는지 확인한다

## Phase 3: User Story 1 - 한국어로 제품 화면을 본다 (P1)

**독립 검증**: 브라우저 언어가 한국어일 때 주요 화면이 한국어로 나온다.

- [x] T009 [US1] `src/i18n/locales.ts`와 테스트(`src/i18n/translate.test.ts`)를 만든다. 쿠키 → 선호 언어 → `en`, 잘못된 쿠키 값은 무시한다(data-model.md의 "표시 언어", "언어 선택")
- [x] T010 [US1] `src/i18n/translate.test.ts`에 `__t`(없는 키, 빈 값, 앞뒤 공백 보존), `__tf`, `__tx`(자리표시 순서 변경 포함)의 실패하는 테스트를 쓰고 `src/i18n/translate.ts`로 통과시킨다
- [x] T011 [US1] `src/i18n/runtime.ts`에 언어 결정, 번역 목록 로딩(top-level await, 실패하면 영어), `document.documentElement.lang` 설정을 넣는다. `knip.jsonc`의 entry에 이 파일을 더한다
- [x] T012 [US1] `scripts/i18n/catalog.ts`와 테스트를 만든다. 읽기, 정렬해서 쓰기, 추출 문구와의 비교(미번역·쓰이지 않음·자리표시 불일치)
- [x] T013 [US1] `scripts/i18n/cli.ts`에 `extract`를 만들고 `package.json`에 `i18n:extract`를 더한다. `pnpm i18n:extract`로 `src/i18n/locales/ko.json`을 빈 값으로 채운다
- [x] T014 [US1] 용어집과 문체 지침을 `specs/002-app-i18n-korean/glossary.md`에 정한다(주요 SEO 용어, 버튼·라벨·설명의 어투, 번역하지 않는 이름)
- [x] T015 [US1] `src/i18n/locales/ko.json`의 문구를 묶음으로 나눠 번역한다. 자리표시를 보존하고 용어집을 따른다
- [x] T016 [US1] 로컬 서버를 한국어로 열어 주요 화면 10개를 확인한다. 남은 영어 문구를 `scripts/i18n/config.ts`의 규칙·`extraStrings`로 보정하고 다시 추출·번역한다
- [x] T017 [US1] `tests/i18n-korean.spec.ts`에 첫 화면 한국어 표시, 데이터 값 비번역, 페이지 오류 없음을 확인하는 Playwright 테스트를 쓴다

## Phase 4: User Story 2 - 언어를 직접 바꾼다 (P2)

**독립 검증**: 계정 메뉴에서 언어를 바꾸면 화면이 바뀌고 다시 열어도 유지된다.

- [x] T018 [US2] `src/i18n/runtime.ts`에 `setLocale`(쿠키 저장 뒤 다시 불러오기)을 넣고 쿠키 문자열을 테스트한다(data-model.md의 "언어 선택" 속성)
- [x] T019 [US2] `src/i18n/LanguageMenu.tsx`를 만든다. 드롭다운용 항목과 로그인 전 화면용 선택(contracts/i18n.md 6절)
- [x] T020 [US2] 연결 지점 세 곳에 넣는다. `src/client/components/Sidebar.tsx`, `src/routes/_app/settings/index.tsx`, `src/client/features/auth/AuthPage.tsx`
- [x] T021 [US2] `tests/i18n-korean.spec.ts`에 언어 전환과 유지를 확인하는 테스트를 더한다

## Phase 5: User Story 4 - 원본을 받아도 번역이 유지되고 빠진 번역을 찾는다 (P2)

**독립 검증**: 새 문구를 더해도 빌드가 통과하고 검사가 그 문구를 보고한다.

- [x] T022 [US4] `scripts/i18n/cli.ts`에 `check`(언어별 수와 목록, 자리표시 오류면 종료 코드 1, `--strict`)와 `extract --prune`을 만들고 `package.json`에 `i18n:check`를 더한다. 명령의 동작을 테스트한다
- [x] T023 [US4] quickstart.md 5절(새 문구 추가 → 빌드 통과 → 검사 보고)을 실행하고 결과를 기록한다
- [x] T024 [US4] `docs/maintainers/fork/workflow.md`에 수정한 원본 소유 파일 7개와 "원본을 받은 뒤 번역을 맞추는 절차"를 적고, `.specify/workflow.env`의 `UPSTREAM_PROTECTED_PATHS`에 해당 경로를 더한다

## Phase 6: User Story 3 - 날짜와 숫자를 고른 언어의 표기로 본다 (P3)

**독립 검증**: 한국어 상태에서 날짜·숫자 표기가 한국어 형식이고 영어 상태는 지금과 같다.

- [x] T025 [US3] `scripts/i18n/analyze.test.ts`에 R9(인자 없음, `undefined`, `[]`, `"en-US"`, 그 밖의 값)의 실패하는 테스트를 쓰고 통과시킨다
- [x] T026 [US3] `src/i18n/locales.ts`에 `localeTag`를 넣고 테스트한 뒤 `src/i18n/runtime.ts`의 `__tl`로 내보낸다
- [x] T027 [US3] 한국어 상태에서 날짜·상대 시간·숫자가 있는 화면을 확인하고 `extraStrings`로 "just now" 같은 남은 문구를 보정한다

## Phase 7: Polish

- [x] T028 `pnpm build:standalone`과 `AUTH_MODE=everyapp pnpm exec vite build`가 성공하는지 확인하고, 한국어 목록 조각의 크기와 서버 번들에 목록이 없음을 기록한다
- [x] T029 `pnpm run ci:check`와 `pnpm run test:ci`를 실행해서 기준선과 비교한다
- [x] T030 독립 리뷰(명세 준수, 코드 품질)를 받고 Critical·Important 문제를 해결한다
- [x] T031 quickstart.md 전체를 실행하고 SC-001~SC-008의 결과를 `specs/002-app-i18n-korean/verification.md`에 적는다
- [ ] T032 converge로 명세와 구현을 비교하고 남은 과제를 정리한 뒤 브랜치를 마무리한다

## Dependencies

- T002 → T004~T007. T003 → T004~T007. T007은 런타임의 export 이름이 필요하므로 T010·T011과 함께 빌드를 확인한다(T008).
- US1(T009~T017)은 Phase 2가 끝나야 시작한다. T013 → T015 → T016.
- US2(T018~T021)는 T011 뒤에 시작한다. US4의 T022는 T012·T013 뒤, US3(T025~T027)은 Phase 2 뒤에 시작한다.
- T015의 번역 묶음은 서로 다른 파일 조각을 다루므로 병렬로 진행한다.

## Implementation Strategy

1. Phase 1~2로 영어 상태가 그대로임을 먼저 확보한다.
2. US1을 끝내면 한국어 사용자가 제품을 쓸 수 있다(MVP).
3. US2, US4, US3 순서로 더한다.

## 검증 과제 (삭제하지 않는다)

- 실행 입력: 태스크 ID, 선행 의존, 변경 파일, 완료 조건과 검증 명령을 적는다. Superpowers 실행 스킬은 이 tasks.md를 정본으로 사용한다.
- 작업 격리: 구현 코드 수정 전에 worktree를 준비·확인하고 같은 기능의 spec·plan·tasks가 있는지 확인한다.
- 코드 리뷰: 명세 준수·코드 품질을 검토하고 Critical·Important 문제를 해결한다. 독립 리뷰를 못 하면 그 한계를 기록한다.
- 품질 게이트: 변경 범위에 맞는 검사와 운영 문서(docs/maintainers/fork/workflow.md)의 품질 게이트를 실행하고, 기준선 대비 새 실패가 0개인지 기록한다.
- 종단 검증: quickstart.md를 실제로 실행하고 결과를 verification.md에 기록한다.
- SC 검증: spec.md의 SC-###마다 측정·확인 결과를 남긴다.
- 동작 테스트에는 구현 전 실패와 구현 후 통과를 연결한다. 문서·번역만 바꾸면 해당 없음과 이유를 기록한다.
- 브랜치 마무리: 최신 검증과 converge 뒤에 진행한다. 남은 과제가 있으면 구현·리뷰·검증으로 돌아간다.
- 원본 관련 변경이면 원본 SHA와 cherry-pick·adapt·exclude·spec·건너뜀·기준선 판정을 남긴다.

## Phase 8: Convergence

- [ ] T033 호스팅 모드에서 온보딩·결제·조직 설정 화면을 한국어로 열어 번역 비율과 배치를 확인하고 `specs/002-app-i18n-korean/verification.md`에 더한다 per SC-001 (partial)
- [ ] T034 Every App 배포 환경(`everyapp deploy`의 빌드)에서 한국어 표시와 언어 전환을 확인한다. 로컬에서는 원본의 보호 장치 때문에 이 빌드를 실행할 수 없다 per FR-014 (partial)
- [ ] T035 `src/client/features/ai-visibility/shared.tsx`의 `AiMatchBadge`가 `Mentioned`·`Cited`를 영어로 표시한다. 같은 값이 표시와 비교에 함께 쓰여서 플러그인이 바꿀 수 없으므로, 그대로 둘지 원본에 구조 변경을 제안할지 정한다 per FR-001 (partial)
