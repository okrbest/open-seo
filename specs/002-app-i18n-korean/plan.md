# Implementation Plan: 제품 화면 다국어 지원과 한국어

**Branch**: `002-app-i18n-korean` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-app-i18n-korean/spec.md`

## Summary

화면 소스를 고치지 않고 다국어를 지원한다. 포크 소유의 Vite 플러그인이 빌드 중에 `src/client`·`src/routes`의 영어 문구를 런타임 조회로 바꾸고,
런타임은 영어 원문을 키로 번역 목록을 조회한다. 언어는 브라우저에서 쿠키와 선호 언어로 정하고, 번역 목록을 화면 모듈보다 먼저 불러온다.
한국어 번역 목록을 작성하고, 계정 메뉴와 로그인 전 화면에 언어 선택을 둔다. 근거와 대안은 [research.md](research.md)에 있다.

## Technical Context

**Language/Version**: TypeScript 5.9, Node 22, React 19

**Primary Dependencies**: Vite 8(Rolldown), TanStack Start·Router, `typescript` 컴파일러 API(분석), `magic-string`(치환과 소스맵, 새 devDependency)

**Storage**: 브라우저 쿠키 `openseo-locale`, 저장소 파일 `src/i18n/locales/ko.json`. DB 변경 없음

**Testing**: Vitest(`scripts/**/*.test.ts`, `src/**/*.test.ts`), Playwright(`tests/`, 로그인 없는 로컬 모드)

**Target Platform**: 브라우저(화면은 클라이언트에서만 그린다). 서버 번들(Cloudflare Workers, Docker standalone)에서는 런타임이 원문을 그대로 돌려준다

**Project Type**: 웹 애플리케이션(단일 저장소의 앱 영역)

**Performance Goals**: 영어 사용자는 번역 목록을 내려받지 않는다. 문구 조회는 객체 속성 조회 한 번이다

**Constraints**: 원본 소유 화면 소스를 고치지 않는다. 수정하는 원본 소유 파일은 10개 이하다. 영어 상태의 출력은 지금과 같아야 한다

**Scale/Scope**: 고유 문구 약 2,300개, 대상 파일 약 590개, 날짜·숫자 호출 약 90곳

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| 원칙                       | 판정 | 근거                                                                                                                   |
| -------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------- |
| I. 작업 브랜치·선형 반영   | 통과 | `002-app-i18n-korean`에서 작업하고 `--ff-only`로 반영한다                                                              |
| II. 기존 아키텍처와 규칙   | 주의 | 기성 라이브러리 대신 전용 플러그인을 쓴다. 아래 Complexity Tracking에 정당화했다. 백엔드·DB는 건드리지 않는다          |
| III. 도구와 검사           | 통과 | pnpm, `ci:check`, `test:ci`를 쓰고 기준선과 비교한다                                                                   |
| IV. 증거                   | 통과 | 스파이크 결과를 research에, 검증 결과를 `verification.md`에 적는다                                                     |
| V. spec-kit과 Superpowers  | 통과 | plan·tasks는 spec-kit, 실행은 Superpowers 스킬로 한다                                                                  |
| VI. 경로와 메모리          | 통과 | 저장소 기준 상대 경로만 쓴다                                                                                           |
| VII. 한국어로 짧게         | 통과 | 명세는 한국어, 코드·주석·커밋은 영어다. 번역 목록의 한국어는 산출물이다                                                |
| VIII. 원본과의 차이를 작게 | 통과 | 화면 소스의 문구를 고치지 않는다. 수정하는 원본 소유 파일 7개를 운영 문서의 표와 `UPSTREAM_PROTECTED_PATHS`에 기록한다 |
| IX. 운영과 배포 분리       | 통과 | 배포·릴리스·push는 하지 않는다                                                                                         |

설계 뒤 재검토: 판정이 같다. 원본 소유 파일의 수정은 연결 지점 7개로 한정된다.

## Project Structure

### Documentation (this feature)

```text
specs/002-app-i18n-korean/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/i18n.md
├── checklists/requirements.md
├── tasks.md            # speckit-tasks가 만든다
└── verification.md     # 구현 중에 만든다
```

### Source Code (repository root)

```text
scripts/i18n/                     # 포크 소유. knip의 entry(scripts/**)에 이미 든다
├── config.ts                     # 판별 규칙의 목록과 대상 경로
├── analyze.ts                    # 소스 → 치환 목록과 추출 문구(순수 함수)
├── analyze.test.ts
├── vite-plugin-i18n.ts           # analyze를 transform 훅에 연결한다
├── catalog.ts                    # 번역 목록 읽기·쓰기·비교
├── catalog.test.ts
└── cli.ts                        # i18n:extract, i18n:check

src/i18n/                         # 포크 소유
├── runtime.ts                    # locale, setLocale, __t, __tf, __tx, __tl
├── translate.test.ts
├── locales.ts                    # 지원 언어, 쿠키·선호 언어 → 언어(순수 함수)
├── translate.ts                  # 번역 목록 → 조회 함수(순수 함수)
├── LanguageMenu.tsx              # 계정 메뉴와 로그인 전 화면의 언어 선택
└── locales/ko.json

tests/i18n-korean.spec.ts         # 포크 소유. Playwright
```

수정하는 원본 소유 파일은 다음 7개다.

| 파일                                    | 수정                                                                 |
| --------------------------------------- | -------------------------------------------------------------------- |
| `vite.config.ts`                        | 플러그인 import 한 줄과 `plugins` 배열의 한 줄                       |
| `package.json`                          | `i18n:extract`·`i18n:check` 스크립트, `magic-string` devDependency   |
| `pnpm-lock.yaml`                        | 위 의존성                                                            |
| `knip.jsonc`                            | `src/i18n/runtime.ts`를 entry에 더한다(생성 코드만 쓰는 export)      |
| `src/client/components/Sidebar.tsx`     | 계정 메뉴의 테마 아래에 언어 선택을 더한다(import 한 줄과 JSX 한 줄) |
| `src/routes/_app/settings/index.tsx`    | 설정의 Appearance에 언어 선택을 더한다(import 한 줄과 JSX 한 줄)     |
| `src/client/features/auth/AuthPage.tsx` | 로그인 전 화면에 언어 선택을 더한다(import 한 줄과 JSX 한 줄)        |

**Structure Decision**: 빌드 도구는 `scripts/i18n/`, 런타임과 번역 목록은 `src/i18n/`에 둔다. 두 디렉터리는 원본에 없으므로 원본과 충돌하지 않는다.
`scripts/**/*.test.ts`와 `src/**/*.test.ts`는 기존 Vitest 설정이 이미 포함한다.

## Complexity Tracking

| Violation                                                                 | Why Needed                                                                      | Simpler Alternative Rejected Because                                                                                                        |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 기성 i18n 라이브러리 대신 전용 플러그인(원칙 II의 "기존 라이브러리 우선") | 화면 소스를 고치지 않으면서 모듈 최상위의 문구(메뉴, 표 정의)까지 번역해야 한다 | `t()` 방식은 화면 파일 약 330개를 고쳐서 원본 반영을 막는다. 소스 무수정 도구 중 가장 가까운 wuchale은 모듈 최상위 문자열을 지원하지 않는다 |
| 판별 규칙을 포크가 유지한다                                               | 어떤 문자열이 화면 문구인지 소스만으로 정해야 한다                              | 넓은 규칙(대문자로 시작하는 모든 문자열)은 비교·전송에 쓰이는 값을 건드릴 수 있다. 좁은 규칙과 설정 파일의 예외 목록이 더 안전하다          |

## 구현 순서

1. **분석기와 플러그인**(US1·US4의 기반): `analyze`를 규칙별 테스트로 만든다. 플러그인을 연결하고 영어 상태의 빌드와 기존 테스트가 그대로인지 확인한다.
2. **런타임과 언어 결정**(US1): `resolveLocale`, `__t`·`__tf`·`__tx`·`__tl`, 번역 목록 로딩.
3. **명령**(US4): `i18n:extract`, `i18n:check`.
4. **언어 선택 화면**(US2): `LanguageMenu`와 연결 지점 두 곳.
5. **날짜·숫자**(US3): R9.
6. **한국어 번역**(US1): 추출한 문구를 용어집에 따라 번역한다. 묶음으로 나눠 병렬로 작성하고 `i18n:check`로 자리표시를 검증한다.
7. **화면 검증과 규칙 보정**(SC-001): 주요 화면을 한국어로 열어 남은 영어 문구를 찾고, 설정의 규칙이나 `extraStrings`를 보정한다.
8. **문서**: 운영 문서의 "수정한 원본 소유 파일" 표와 번역 유지 절차, `UPSTREAM_PROTECTED_PATHS`.

## 위험과 대응

| 위험                                                                        | 대응                                                                                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 번역된 라벨이 다른 곳의 영어 리터럴과 비교되어 한국어에서만 동작이 달라진다 | 영어 상태는 치환 뒤에도 같은 값이므로 영향이 없다. 한국어 상태로 주요 화면을 Playwright로 열어 오류와 동작을 확인한다 |
| 분석 규칙이 원본의 새 문법을 만나 변환에 실패한다                           | 파일 분석이 실패하면 그 파일을 치환하지 않고 경고만 낸다. 빌드는 계속된다                                             |
| 한국어 문구가 길어서 배치가 깨진다                                          | 주요 화면을 캡처해서 확인하고 번역 문구를 줄인다                                                                      |
| top-level await가 일부 빌드 구성에서 문제를 만든다                          | 스파이크에서 기본 빌드와 개발 서버를 확인했다. standalone 빌드와 Every App 빌드를 검증 단계에서 확인한다              |
| 번역 목록 조각이 `charset: "ascii"` 때문에 커진다                           | 한국어 사용자만 내려받는다. 크기를 측정해서 기록한다                                                                  |

## 프로젝트 검토

- 시작 브랜치와 기준 커밋: `main`의 `af6743ba`에서 `002-app-i18n-korean`을 만들었다.
- 관련 프로젝트 지침과 필요한 스킬: `AGENTS.md`(엔지니어링·테스트 규칙), `docs/maintainers/fork/workflow.md`, `docs/maintainers/review-guidelines.md`.
  구현에는 `using-git-worktrees`, `subagent-driven-development`, `test-driven-development`, `requesting-code-review`, `verification-before-completion`을 쓴다.
- 영역별 변경을 나눌 방법: 빌드 도구(`scripts/i18n/`), 런타임(`src/i18n/`), 번역 목록, 연결 지점, 문서로 나눠 커밋한다.
- worktree 준비·재사용 방법과 새 환경으로 전달할 명세 커밋: 명세·계획·태스크를 이 브랜치에 커밋한 뒤 `.worktrees/002-app-i18n-korean`을 만들고 `pnpm install`한다.
- Superpowers 실행 방식: 분석기·런타임·명령은 이 세션에서 TDD로 순차 실행한다. 번역 작성은 묶음별 서브에이전트로 병렬 실행한다. 태스크 ID는 `tasks.md`의 번호를 그대로 쓴다.
- 명세 준수·코드 품질 리뷰 방법과 독립 리뷰 지원 여부: 구현 뒤 독립 서브에이전트에게 계약 문서와 diff를 주고 리뷰를 맡긴다.
- 원본 충돌 가능성과 포크가 수정한 원본 소유 파일에 대한 영향: 위 표의 7개 파일. `vite.config.ts`와 `package.json`은 원본이 자주 고치지만 수정이 한두 줄이다.
- 두 DB 방언 영향과 스키마·마이그레이션 필요 여부: 없다.
- `review-guidelines.md`의 불변 조건 영향: 없다. 서버 코드와 데이터 접근을 바꾸지 않는다.
- MCP 도구·배포 스킬 변경에 따른 플러그인 버전 올림 필요 여부: 없다.
- 실행 모드 중 영향을 받는 모드와 모드별 검증: 모든 모드가 같은 클라이언트 번들을 쓴다. 기본 빌드, `build:standalone`, `AUTH_MODE=everyapp` 빌드가 성공하는지 확인한다.
- 기준선·품질 게이트·종단 검증 명령: `pnpm run ci:check`, `pnpm run test:ci`, `pnpm exec vite build`, `pnpm build:standalone`, [quickstart.md](quickstart.md)의 Playwright 검증.
- 개인 경로 없이 다른 체크아웃에서 재현할 방법: `pnpm install` 뒤 quickstart의 명령을 그대로 실행한다.
