# OpenSEO 개발 원칙

## 핵심 원칙

### I. 작업 브랜치에서 일하고 선형으로 반영한다

`main` 브랜치는 공표 기준이다. 첫 편집 전에 작업 브랜치를 준비하거나 기존 작업 브랜치를 확인한다. 기능은 `NNN-기능`, 작은 수정은 `fix/`·`chore/` 브랜치를 쓴다.
`main`에는 모든 작업 브랜치를 선형으로만 반영한다. 방법은 로컬 `git merge --ff-only` 또는 rebase merge PR이다.
merge commit은 선형 이력을 깨뜨리고, squash는 커밋별 기록을 합치므로 둘 다 쓰지 않는다.
`main` 브랜치가 앞서 있으면 작업 브랜치를 그 위로 rebase한 뒤 반영한다. 이미 push한 작업 브랜치를 rebase했다면
그 브랜치에만 `--force-with-lease`로 push한다. `main` 브랜치는 rebase하거나 force push하지 않는다.

이 저장소는 원본을 포크해서 독자적으로 개발한다. `upstream` 원격은 원본(every-app/open-seo)을 가리킨다.
`upstream-main` 브랜치는 `upstream/main` 브랜치만 fast-forward로 추적한다. mirror에는 자체 커밋을 넣지 않고,
origin에 push하지 않으며, reset하거나 force push하지 않는다.

원본 반영은 `sync/upstream-YYYYMMDD` 작업 브랜치에서 진행한다. 미반영 커밋을 오래된 순서로 한 커밋씩 평가해서
cherry-pick·adapt·exclude·spec·건너뜀 중 하나로 처리한다. 커밋마다 사용자의 명시적인 결정을 받고, 결정 전에는 코드를 바꾸지 않는다.
여러 원본 커밋을 merge commit 하나로 일괄 반영하지 않는다.
처리 여부는 커밋 본문의 원본 기록(`cherry picked from commit` 문구와 `Upstream:` 링크)과 ledger(`docs/maintainers/fork/upstream-unmerged-commits.md`)의
제외·spec·기준선 부록으로 추적한다. 별도 상태 파일은 두지 않는다.

### II. 기존 아키텍처와 프로젝트 규칙을 따른다

저장소에 이미 있는 에이전트 지침(`AGENTS.md`)과 프로젝트 문서의 규칙을 유지한다.
생성 파일은 직접 고치지 않고 생성 명령으로 다시 만든다. 영역의 경계를 넘는 변경은 작게 나눠서 검토한다.

이 저장소의 원본 지침은 `AGENTS.md`와 `docs/maintainers/review-guidelines.md`다. 두 문서의 엔지니어링 원칙, 테스트 규칙,
플러그인 버전 규칙, 문서 대상 구분, 불변 조건(테넌트 범위, 두 방언 동등성, 과금 경계, SSRF 처리)을 그대로 따른다. 이 문서는 그 내용을 복제하지 않는다.

- 영역: 앱(`src/`, TanStack Start와 Cloudflare Workers), 사이트 감사 Worker(`src/audit-worker.ts`), Docker standalone 서버(`src/standalone-server.ts`),
  웹사이트·문서 워크스페이스(`web/`), 배포 구성(`deploy/`), 에이전트 플러그인(`plugins/openseo/`)이다. `web/`는 의존성과 빌드를 따로 가진다.
- 백엔드 경로: 새 기능은 TanStack server function → service → repository 순서로 만든다. 스키마·쿼리·변경은 SQLite와 Postgres 양쪽에서 동작해야 한다.
- 실행 모드: 호스팅, Cloudflare 셀프호스트, Docker standalone, Every App(`AUTH_MODE=everyapp`)이 있다. 한 모드의 변경이 다른 모드를 깨뜨리지 않는지 확인한다.
- 테스트: `AGENTS.md`의 Testing 절이 테스트 작성 방식을 정한다. TDD를 적용할 때도 공개 진입점에서 검증하고, 불변 조건마다 테스트를 하나만 둔다.
- 생성 파일: `src/routeTree.gen.ts`(TanStack Router가 dev·build 중에 만든다), `src/worker-configuration.d.ts`(`pnpm cf-typegen`),
  `drizzle/sqlite/`·`drizzle/pg/`(`pnpm db:generate`), Better Auth 스키마(`pnpm auth:generate`, 손으로 복원한 인덱스를 보존한다),
  `plugins/openseo/skills/`(`pnpm sync-plugin-skills`), `src/public/report-widgets/`(`pnpm build:report-widgets`)는 직접 고치지 않는다.
- 문서 위치: 사용자 문서는 `docs/`(`docs/maintainers/` 제외)와 `web/content/docs/`, 원본의 공개 설계 기록은 `docs/maintainers/specs/`다.
  포크의 spec-kit 산출물은 `specs/NNN-기능/` 디렉터리에, 포크 운영 문서는 `docs/maintainers/fork/`에 둔다. 원본의 설계 기록에 포크 작업 기록을 섞지 않는다.
- 라이선스: MIT다. 원본의 `LICENSE`와 저작권 고지를 유지하고, 소스 파일에 라이선스 헤더를 붙이지 않는다.

### III. 도구와 검사를 통일한다

전역 환경 관리자와 개인 플러그인 설정을 프로젝트 작업 중에 임의로 설치하거나 수정하지 않는다.
이미 실패하는 검사가 있으면 변경 전후의 실패 목록으로 구분하고, 기준선 대비 새 실패를 0개로 유지한다.

- 패키지 관리자는 pnpm(`package.json`의 `packageManager` 버전)이고 Node는 CI와 같은 22를 쓴다. 의존성은 `pnpm install --frozen-lockfile`로 설치한다.
  pnpm 설정은 `pnpm-workspace.yaml`에만 둔다. `web/`는 `pnpm --dir web`으로 따로 설치하고 검사한다.
- 품질 게이트는 `pnpm run ci:check`(prettier, knip, tsc, oxlint, 플러그인 스킬 동기화 확인)와 `pnpm run test:ci`(vitest)다.
  변경 범위별 추가 검사(Worker 빌드, standalone, 웹사이트, Playwright)는 [구현 규율](../implementation-discipline.md)의 표를 따른다.
- 기준선: 도입 시작 커밋 `6f68494e`에서 `pnpm run ci:check`와 `pnpm run test:ci`(299 파일, 2130 테스트)가 모두 통과했다. 이미 실패하는 검사는 없다.
  그래서 두 명령의 새 실패는 모두 해당 변경이 만든 것으로 본다. 측정하지 않은 검사는 구현 규율에 미측정으로 적었다.
- 워크플로 구성은 `node .specify/scripts/check-workflow-wiring.mjs`와 `.specify/scripts/tests/`의 테스트로 검사한다.

### IV. 결과를 증거로 설명한다

의미 있는 동작 검증은 실패 → 수정 → 통과를 확인한다. 문서·번역·단순 설정에는 불필요한 테스트를 만들지 않는다.
명령·종료 코드·결과·미검증 항목을 `specs/<feature>/verification.md`에 기록한다.
`quickstart.md`를 실제로 실행하고, `spec.md`의 SC-###별 결과를 대응시킨다.
실행하지 않은 검사와 보호 설정을 완료했다고 쓰지 않는다.

### V. spec-kit과 Superpowers의 역할을 나눈다

요청마다 운영 문서의 분류 기준을 적용한다. 아래 전체 흐름은 새 기능·설계 변경과 해당 기능의 구현 재개에 적용한다.
단순 수정과 국소 버그 수정은 운영 문서·구현 규율에 정한 단축 절차를 따른다. 영향이 커지면 재분류한다.

spec-kit 산출물은 `specs/<feature>/`에 모은다. 구현 계획을 중복해서 작성하지 않는다.
설계는 brainstorming으로 시작하고 원칙을 수립·확인한 뒤 specify·plan·tasks로 구체화한다. clarify·analyze는 필요한 경우 보완한다.
spec-kit 스킬의 진입점은 .claude/skills, .agents/skills, .cursor/skills이며, 모두 같은 정본을 합성한다.
공식 스킬을 직접 편집하지 않고 `project-workflow` preset으로 규율을 합성한다. 합성과 업그레이드는
`.specify/scripts/bash/upgrade-integrations.sh`로 모든 통합에 함께 적용한다.
implement 뒤에는 converge로 명세와 구현의 차이를 확인한다. 완료 체크 표시만으로 통과를 추정하지 않는다.
speckit-implement는 `.specify/implementation-discipline.md`를 읽고 해당 Superpowers 스킬을 명시적으로 로드한다.
코드 수정 전에 using-git-worktrees로 작업 격리를 준비·확인한다. tasks.md를 입력으로 subagent-driven-development 또는 executing-plans를 실행한다.
TDD, requesting-code-review·receiving-code-review, verification-before-completion을 거쳐 구현을 검증한다.
finishing-a-development-branch는 검증과 converge 뒤에 실행하고 이 문서의 선형 반영·사용자 작업 보존 규칙을 따른다.
Superpowers 규율은 자동으로 적용되지 않는다. 설치되지 않은 도구는 실제로 실행한 동등 절차와 구분해서 기록한다.
사용자가 승인한 범위는 반복해서 승인받지 않는다. 외부 게시·PR 병합·배포는 현재 요청의 권한 범위에서 판단한다.

### VI. 경로와 메모리를 이식하지 않는다

명세·스킬·에이전트 규칙·메모리에는 저장소 상대 경로를 쓴다. 실행 중 저장소 루트는
스크립트 위치나 `git rev-parse --show-toplevel`로 구한다. 사용자명·홈 절대 경로·
플러그인 캐시 버전 경로·다른 프로젝트의 활성 명세·세션 기록을 복사하지 않는다.
로컬 `feature.json`, worktree, brainstorm 출력, 에이전트의 개인 설정은 추적하지 않는다.

### VII. 한국어로 짧게 쓴다

명세와 운영 문서는 한국어로 쓴다. 짧은 문장·능동태·단정적 서술을 쓰되, 조사와 어미는 생략하지 않는다.
번역투, 불필요한 명사화, 영어 은유의 직역, 과도한 관형절을 피한다.
코드 식별자·명령·경로·API·FR/SC 식별자·Given/When/Then은 원형을 유지한다.

이 원칙은 포크가 쓰는 명세(`specs/NNN-기능/`)와 `docs/maintainers/fork/`의 운영 문서에 적용한다.
코드·주석·커밋 메시지·PR 설명·사용자 문서·원본 소유 문서는 원본 관례대로 영어로 쓴다.

### VIII. 원본과의 차이를 작게 유지한다

이 포크의 독자 개발은 원본 위에 쌓인다. 원본 소유 파일을 많이 고칠수록 이후 원본 반영에서 충돌이 늘어난다.

- 새 기능은 새 파일·새 모듈로 추가하는 방법을 먼저 찾는다. 원본 파일은 필요한 연결 지점만 고친다.
- 원본 파일의 포매팅·이름·구조를 취향으로 바꾸지 않는다. 원본에도 필요한 수정은 원본에 이슈로 제안할지 사용자와 정한다(원본은 외부 PR을 병합하지 않는다).
- 수정한 원본 소유 파일은 운영 문서의 표에 경로·내용·이유를 기록하고 `.specify/workflow.env`의 `UPSTREAM_PROTECTED_PATHS`에 넣는다.
- DB 마이그레이션은 번호 순서로 쌓이므로 포크의 스키마 변경은 원본의 다음 마이그레이션과 충돌한다.
  스키마를 바꾸는 기능은 plan에서 원본 마이그레이션과 공존할 방법을 먼저 정한다.

### IX. 운영과 배포를 원본과 분리한다

- `package.json`의 `deploy:prod`·`deploy:web`은 원본 저장소의 워크플로를 실행한다. 포크에서 실행하지 않는다.
- 배포, 릴리스 게시(`release:publish`), 원격 DB 마이그레이션(`db:migrate:prod`), 플러그인 버전 올림, push, PR 생성은 사용자가 그 작업을 명시적으로 요청했을 때만 실행한다.
- 원본의 계정·도메인·비밀값을 전제로 한 설정(`.github/workflows/`의 배포 워크플로, `deploy/`, `wrangler*.jsonc`, 플러그인의 MCP 엔드포인트)을
  원본에서 받을 때는 포크 환경에서 어떤 일이 생기는지 확인하고 보고한다.
- 비밀값은 `.dev.vars`와 `.env.*`에만 둔다. 명세·운영 문서·ledger에 적지 않는다.

## 거버넌스

이 원칙은 이 저장소의 다른 관행보다 우선한다. 외부에서 받은 지침과 충돌하면, 어느 한쪽을 조용히 바꾸지 않고 차이를 보고한다.

- 개정: `speckit-constitution`으로 진행하고 사용자의 명시적 승인을 받는다. 개정과 같은 작업에서 관련 스킬·preset·운영 문서·검사를 맞춘다.
- 버전: 원칙의 삭제나 의도의 재정의는 MAJOR, 원칙 추가나 절차의 실질적 변경은 MINOR, 표현 교정은 PATCH로 올린다.
- 준수 검토: 기능마다 `plan.md`의 Constitution Check에 원칙별 판정을 적고, 위반은 Complexity Tracking에 정당화한다.
- 실행 지침: [운영 문서](../../docs/maintainers/fork/workflow.md), [구현 규율](../implementation-discipline.md)
- 원본 반영: [원본 정책](../upstream-policy.md)과 `speckit-sync` 스킬

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01

<!-- spec-workflow v1.3.0 -->
