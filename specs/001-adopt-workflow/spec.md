# 결합 워크플로 도입

## 목적

OpenSEO 포크에 spec-kit(명세 파이프라인)과 Superpowers(구현 규율)를 결합한 개발 워크플로를 도입한다.
표준은 spec-workflow v1.3.0이고, 기본 모듈과 원본 동기화 모듈을 함께 설치한다.

- Claude Code, Codex, Cursor에서 같은 명세 흐름과 구현 절차를 쓴다.
- every-app/open-seo(원본) 위에서 독자 개발을 하면서 원본의 변경을 커밋 단위로 평가해 받아 온다.
- 원본의 지침(`AGENTS.md`, `docs/maintainers/review-guidelines.md`)과 CI를 그대로 유지한다.

## 프로필 요약

| 항목              | 값                                                                               |
| ----------------- | -------------------------------------------------------------------------------- |
| 프로젝트 이름     | OpenSEO                                                                          |
| 기본 브랜치       | `main`                                                                           |
| 에이전트          | `claude codex cursor-agent`, 기본 통합은 `claude`                                |
| 문맥 파일         | `AGENTS.md` 하나. Claude는 `.claude/CLAUDE.md`의 `@../AGENTS.md` import로 읽는다 |
| 운영 문서         | `docs/maintainers/fork/workflow.md`                                              |
| 원본              | `upstream` 원격의 `main`(every-app/open-seo), mirror는 `upstream-main`           |
| ledger            | `docs/maintainers/fork/upstream-unmerged-commits.md`                             |
| 마이그레이션 경로 | `drizzle/sqlite/`, `drizzle/pg/`                                                 |
| 품질 게이트       | `pnpm run ci:check`, `pnpm run test:ci`                                          |
| 시작 상태         | 포크와 원본이 같은 커밋(`6f68494e`)이다. 기준선 기록이 필요 없다(상태 A)         |

## 성공 기준

- **SC-001**: `node .specify/scripts/check-workflow-wiring.mjs`가 `Workflow wiring OK: 3 integrations × 11 skills (fork)`를 출력한다.
- **SC-002**: `.specify/scripts/tests/`의 테스트 다섯 개가 모두 통과한다.
- **SC-003**: `specify integration status --json`이 `ok`이고 수정·누락 파일이 0개다. `specify workflow resolve speckit`에 `project:project-converge`가 있다.
- **SC-004**: 도입 뒤에도 `pnpm run ci:check`와 `pnpm run test:ci`가 기준선과 같이 통과한다.
- **SC-005**: `upstream-sync.sh status`의 pending이 `git log HEAD..upstream/main`의 커밋 수와 같다.
- **SC-006**: Claude Code, Codex, Cursor의 새 세션에서 문맥 파일과 `speckit-*` 스킬, Superpowers 스킬을 읽는다.

## 범위 밖

- 원본 커밋의 실제 반영. 첫 동기화 세션은 `speckit-sync`로 따로 진행한다.
- 원격 저장소에 대한 push, PR, 브랜치 보호 설정.
