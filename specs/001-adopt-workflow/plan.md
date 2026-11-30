# 도입 계획

표준 문서 03(기본 모듈)과 04(포크 모듈)의 절차를 따른다. 이 문서는 이 프로젝트에서 내린 판단과 고친 파일을 기록한다.

## 프로젝트에 맞춘 판단

| 판단                                                                                                       | 이유                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 문맥 파일은 `AGENTS.md` 하나만 관리한다                                                                    | 원본이 이미 `.claude/CLAUDE.md`에서 `@../AGENTS.md`를 import한다. 루트 `CLAUDE.md`를 새로 만들면 같은 블록을 두 곳에서 관리해야 한다                    |
| 운영 문서와 ledger를 `docs/maintainers/fork/`에 둔다                                                       | 이 저장소의 `docs/`는 공개 사용자 문서이고, 개발 절차는 `docs/maintainers/`에 두도록 `AGENTS.md`가 정한다. `fork/` 하위 디렉터리로 원본 문서와 구분한다 |
| spec-kit 산출물은 `specs/NNN-기능/` 디렉터리에 둔다                                                        | 원본의 설계 기록(`docs/maintainers/specs/`, `specs/*.md`)은 공개 기록이라 작업 기록을 섞지 않는다. 디렉터리와 파일이라 이름이 겹치지 않는다             |
| 명세와 운영 문서는 한국어, 코드·커밋·PR·사용자 문서는 영어로 쓴다                                          | 원본 이력과 cherry-pick 커밋이 영어이고, 원본 반영 때 문서 충돌을 줄인다                                                                                |
| constitution에 VIII(원본과의 차이를 작게 유지), IX(운영과 배포의 분리)를 더한다                            | 원본 위에서 독자 개발을 계속하려면 원본 파일 수정과 마이그레이션 번호 충돌을 줄여야 한다. `deploy:prod`·`deploy:web`은 원본 저장소를 대상으로 한다      |
| preset에 OpenSEO 포크 규칙과 plan 검토 항목(두 DB 방언, 리뷰 불변 조건, 플러그인 버전, 실행 모드)을 더한다 | 세 에이전트의 `speckit-*` 스킬이 같은 프로젝트 규칙을 읽게 한다                                                                                         |
| CI는 `ci.yml`을 고치지 않고 `workflow-check.yml`을 새로 둔다                                               | 원본 소유 파일을 고치지 않아 원본 반영 때 충돌하지 않는다                                                                                               |
| 보호 경로에 검토 통제 파일, 배포 구성, 플러그인 배포 파일을 넣는다                                         | 원본의 계정과 비밀값을 전제로 하거나 포크가 고친 파일이라 `signals`가 따로 표시해야 한다                                                                |

## 고친 원본 소유 파일

| 파일              | 수정                                           |
| ----------------- | ---------------------------------------------- |
| `AGENTS.md`       | 첫 제목 아래에 워크플로 핸드오프 블록을 넣었다 |
| `.gitignore`      | 로컬 상태와 임시 경로의 무시 규칙을 더했다     |
| `.prettierignore` | spec-kit 관리 파일과 ledger를 제외했다         |
| `knip.jsonc`      | `.specify/**`를 검사 대상에서 제외했다         |

## 새로 더한 것

- `.specify/`: 스캐폴딩, constitution, 구현 규율, 원본 정책, preset, 검사 스크립트와 테스트, `workflow.env`
- `.claude/skills/speckit-*`, `.agents/skills/speckit-*`, `.cursor/skills/speckit-*`: 통합마다 스킬 11개(`speckit-sync` 포함)
- `docs/maintainers/fork/workflow.md`, `docs/maintainers/fork/upstream-unmerged-commits.md`
- `.github/workflows/workflow-check.yml`
- `specs/001-adopt-workflow/`

## 검증

`verification.md`에 기준선, 구성 검사, 테스트, 품질 게이트, 에이전트별 동작 확인 결과를 기록한다.
