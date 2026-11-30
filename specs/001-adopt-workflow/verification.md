# 검증 기록

## 환경과 대상

| 항목     | 기록                                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------------- |
| 표준     | spec-workflow v1.3.0(표준 저장소 커밋 `e41bd54`)                                                                 |
| 도구     | specify CLI 1.4.5, Git 2.54.0, Node 22.22.0, uv 0.9.28, pnpm 10.30.1                                             |
| 에이전트 | Claude Code 2.1.325(Superpowers 7.0.2 설치), Codex CLI 0.172.0(Superpowers 미설치), Cursor(이 환경에 CLI가 없다) |
| 대상     | 브랜치 `001-adopt-workflow`, 시작 커밋 `6f68494e`, 작업 트리(커밋 전)                                            |
| 날짜     | 2026-12-01                                                                                                       |

## 기준선(시작 커밋 `6f68494e`, 변경 전)

| 명령                | 종료 코드 | 결과                                                            |
| ------------------- | --------- | --------------------------------------------------------------- |
| `pnpm run ci:check` | 0         | prettier, knip, tsc 3종, oxlint, 플러그인 스킬 동기화 확인 통과 |
| `pnpm run test:ci`  | 0         | 299 파일, 2130 테스트 통과                                      |

Worker 빌드, standalone, 웹사이트, Playwright 검사는 측정하지 않았다. 도입은 그 영역의 코드를 바꾸지 않는다.

## 도입 뒤 검사

| SC     | 명령                                                        | 종료 코드 | 결과                                                           |
| ------ | ----------------------------------------------------------- | --------- | -------------------------------------------------------------- |
| SC-001 | `node .specify/scripts/check-workflow-wiring.mjs`           | 0         | `Workflow wiring OK: 3 integrations × 11 skills (fork)`        |
| SC-002 | `node .specify/scripts/tests/workflow-env.test.mjs`         | 0         | 6 통과                                                         |
| SC-002 | `node .specify/scripts/tests/workflow-wiring.test.mjs`      | 0         | 42 통과(아래 "표준과 다른 점"의 보정 뒤)                       |
| SC-002 | `node .specify/scripts/tests/upgrade-integrations.test.mjs` | 0         | 11 통과                                                        |
| SC-002 | `node .specify/scripts/tests/upstream-sync.test.mjs`        | 0         | 34 통과                                                        |
| SC-003 | `specify integration status --json`                         | 0         | `status: ok`, 누락 0, 수정 0, 잘못된 경로 0, 미검사 manifest 0 |
| SC-003 | `specify workflow resolve speckit`                          | 0         | `converge: project:project-converge`                           |
| SC-004 | `pnpm run ci:check`                                         | 0         | 기준선과 같다                                                  |
| SC-004 | `pnpm run test:ci`                                          | 0         | 299 파일, 2130 테스트 통과. 기준선과 같다                      |
| SC-005 | `bash .specify/scripts/bash/upstream-sync.sh status`        | 0         | pending 0. `git log HEAD..upstream/main`도 0개다               |

## 시작 상태 판정(포크 모듈)

- `git merge-base HEAD upstream/main`은 `6f68494e`이고, 포크와 원본의 `main`이 같은 커밋이다.
- `git cherry -v HEAD upstream/main`에 `-` 줄이 없다. 상태 A이므로 기준선과 제외 기록을 남기지 않았다.
- 로컬 `upstream-main`은 원본과 같은 커밋이어서 그대로 mirror로 쓴다. origin에는 mirror 사본이 없다.

## 에이전트별 동작 확인(SC-006)

| 에이전트    | 실제 실행                                                      | 결과                                                                                                                                                                                                                      | 한계                                                                                                     |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Claude Code | 새 비대화 세션에 읽기 전용 점검을 요청했다                     | `.claude/CLAUDE.md`의 import로 `AGENTS.md`의 워크플로 절이 실렸다. `speckit-*` 11개와 Superpowers 스킬 10개가 목록에 있다. "새 내보내기 기능" 요청을 전체 결합 흐름으로 분류하고 brainstorming → spec-kit 순서를 제시했다 | 분류 응답만 확인했다. 실제 기능 개발 흐름(specify → implement → converge)은 실행하지 않았다              |
| Codex       | 새 `codex exec` 세션(read-only sandbox)에 같은 점검을 요청했다 | `AGENTS.md`의 워크플로 절을 읽었다. `speckit-*` 11개가 목록에 있다. 같은 요청을 전체 결합 흐름으로 분류했다                                                                                                               | Superpowers 스킬 10개가 모두 목록에 없다. 플러그인을 설치하기 전에는 구현 규율의 순차 절차로 대체된다    |
| Cursor      | 실행하지 않았다                                                | 미검증                                                                                                                                                                                                                    | 이 환경에 Cursor CLI가 없다. 구성 검사는 `.cursor/skills/speckit-*` 11개와 `AGENTS.md` 진입점만 확인한다 |

표준 문서 11의 요청 분류 시나리오 12개와 기능 개발 종단 흐름은 세 에이전트 모두 미검증이다.
구성 검사 통과는 실제 대화에서의 분류 정확도를 보장하지 않는다.

## 표준과 다른 점

| 파일                                              | 차이                                                                                                                | 이유                                                                                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.specify/scripts/tests/workflow-wiring.test.mjs` | "Claude must have an explicit instruction entry point" 사례에서 `.claude/CLAUDE.md`를 먼저 지운다                   | 원본이 둔 `.claude/CLAUDE.md`의 `@../AGENTS.md`가 그 자체로 유효한 진입점이어서, 표준 테스트가 기대한 실패가 나오지 않았다. 표준 저장소에도 같은 보정이 필요하다 |
| `.specify/presets/project-workflow/`              | `commands/project.md`에 "OpenSEO fork rules" 절을, `templates/plan.md`에 검토 항목 네 개를 더했다                   | 프로젝트 규칙을 세 에이전트의 스킬에 합성한다                                                                                                                    |
| `AGENTS.md`                                       | agent-context의 `<!-- SPECKIT START -->` 구간을 파일 끝이 아니라 워크플로 블록 안에 두고 `prettier-ignore`로 감쌌다 | 포크의 수정을 한 구간에 모아 원본 변경과의 충돌을 줄인다. agent-context가 쓰는 형식이 prettier 검사에 걸리지 않게 한다                                           |
| `.specify/workflow.env`                           | 문맥 파일 주석을 이 저장소의 import 구조에 맞게 고쳤다                                                              | 설명이 실제 구조와 맞아야 한다                                                                                                                                   |

## spec-workflow v1.4.0 갱신(2026-12-01)

분류는 단순 수정이다. 표준의 재적용 절차를 따랐고 워크플로의 규칙 내용과 설정 키는 그대로다.
표준 커밋 `a51fac4`를 기준으로, 이 저장소를 clone한 임시 사본에서 실행하고 diff를 검토한 뒤 작업 브랜치로 옮겼다.

| 단계        | 실행                                                                                                                                     | 결과                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 스크립트    | 표준의 `scripts/`를 다시 복사하고 `check-agent-setup.mjs`와 그 테스트를 더했다. wiring 테스트의 `.claude/CLAUDE.md` 보정을 다시 적용했다 | 테스트 통과: workflow-env 6, workflow-wiring 42, upgrade-integrations 11, agent-setup 11, upstream-sync 34 |
| 문서·CI     | 운영 문서의 준비·검증 명령에 상태 확인을 더하고, CI에 `agent-setup` 테스트 단계를 더했다                                                 | 표준 템플릿의 변경과 같다                                                                                  |
| 판 표기     | 규칙 문서·설정·`speckit-sync` 사본·ledger의 표기를 v1.4.0으로 바꿨다                                                                     | `spec-workflow v1.3.0` 표기는 도입 기록인 이 디렉터리에만 남았다                                           |
| preset      | preset 사본의 표기와 판을 바꿔 `specify preset update --dev`로 교체하고 `upgrade-integrations.sh --recompose`를 실행했다                 | `Workflow wiring OK: 3 integrations × 11 skills (fork)`. "OpenSEO fork rules" 절이 세 통합에 남았다        |
| CLI 상태    | `specify integration status --json`, `specify workflow resolve speckit`                                                                  | status ok, 누락·수정·잘못된 경로·미검사 0. `converge: project:project-converge`                            |
| 품질 게이트 | `pnpm run ci:check`                                                                                                                      | 종료 코드 0. 애플리케이션 코드는 바꾸지 않아서 `pnpm run test:ci`는 다시 실행하지 않았다                   |

`node .specify/scripts/check-agent-setup.mjs`의 결과는 다음과 같다(Claude Code 2.1.325, codex-cli 0.172.0).

| 대상        | spec-kit  | Superpowers                                     | 새 세션 확인                                                              |
| ----------- | --------- | ----------------------------------------------- | ------------------------------------------------------------------------- |
| Claude Code | ok, 11/11 | ok, `superpowers@claude-plugins-official` 7.0.2 | `claude -p`: Superpowers 스킬 10개와 `speckit-*` 11개가 목록에 있다       |
| Codex       | ok, 11/11 | ok, `superpowers@openai-curated-remote` 7.0.1   | `codex exec -s read-only`: Superpowers 스킬 10개가 목록에 있다            |
| Cursor      | ok, 11/11 | check, 플러그인 파일 6.1.1이 있다               | 미검증. 터미널에서 확인할 방법이 없어서 Agent 대화에서 직접 확인해야 한다 |

Codex는 예전 마켓플레이스로 설치한 항목이 읽히지 않던 상태였고, 다시 설치한 뒤 스킬이 목록에 올라왔다.

## 남은 작업

- Cursor의 새 Agent 대화에서 Superpowers 스킬 목록을 확인한다. 없으면 `/add-plugin superpowers`로 설치한다.
- 세 에이전트에서 표준 문서 11의 분류 시나리오와 작은 기능의 종단 흐름을 실행하고 이 문서에 결과를 더한다.
- 사용자 확인을 받아 `main`에 `--ff-only`로 반영한다. 반영 뒤 `.git/spec-workflow-adopt.env`를 지운다.
