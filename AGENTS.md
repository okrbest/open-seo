# Agent guidance

<!-- spec-workflow v1.4.0: handoff -->

## spec-kit + Superpowers 워크플로

요청을 받으면 [운영 문서](docs/maintainers/fork/workflow.md)의 분류 절차를 읽고 적용한다. 변경 작업에는 [constitution](.specify/memory/constitution.md)도 확인한다.
원본 동기화 전에는 [원본 정책](.specify/upstream-policy.md)도 읽는다. `upstream-main` 브랜치는 원본을 따라가는 mirror이며 자체 커밋을 넣지 않는다.
`main` 브랜치는 공표 기준이다. 편집 전에 작업 브랜치를 준비하거나 기존 작업 브랜치를 확인한다. 반영은 선형(`--ff-only` 또는 rebase merge)으로만 한다.
spec-kit 스킬은 .claude/skills, .agents/skills, .cursor/skills에 있다. Superpowers 규율은 자동으로 적용되지 않는다. 단계마다 해당 스킬을 실제로 로드한다.
구성은 `node .specify/scripts/check-workflow-wiring.mjs`로 검사한다.
이 절 아래의 원본 지침(Engineering principles부터)은 그대로 유지하며 모든 분류의 작업에 적용한다. 코드·주석·커밋 메시지·사용자 대상 문서는 원본 관례대로 영어로 쓴다.

### 요청을 먼저 분류한다

<!-- spec-workflow v1.4.0: routing -->

의도 → 관련 지침·기존 산출물·작업 상태 → 영향 범위 순으로 확인한다. 아래를 위에서부터 적용한다.

1. **조회·설명·검토**: 읽고 답한다. 수정하거나 브랜치·worktree·spec을 새로 만들지 않는다.
2. **원본 동기화**: 포크 모듈의 원본 정책과 `speckit-sync`를 따른다. 커밋별 결정 절차를 유지하고 `spec` 결정은 전체 결합 흐름으로 넘긴다.
3. **원칙 변경**: constitution과 영향받는 명세·계획·규칙을 갱신한다. 기능 변경은 전체 결합 흐름으로 연결한다.
4. **기존 작업 재개**: 기존 spec·plan·tasks가 요청과 수용 기준을 포함하면 같은 기능의 미완료 단계부터 이어간다. 새 요구는 먼저 관련 산출물에 반영한다.
5. **단순 수정**: 동작·수용 기준·API·데이터·권한·호환성이 그대로이고 영향 범위와 검증 방법이 분명하며 새 설계 선택이 없을 때만 적용한다. 작업 브랜치에서 수정 → diff 검토 → 관련 검사로 끝낸다.
6. **국소 버그 수정**: 기대 동작이 확인되고 기존 설계 안의 제한된 원인만 고친다. 원인 조사 → 격리 확인 → 실패하는 회귀 테스트 → 수정 → 리뷰·완료 전 검증을 적용한다.
7. **전체 결합 흐름**: 새 기능·설계·계약 변경이 있거나 단축 조건을 충족하지 못하면 아래 결합 흐름을 적용한다.

편집 전에 `분류: … / 근거: … / 절차: …`를 알린다. 파일 수·줄 수로 판단하지 않는다. 판단 근거가 부족하면 먼저 읽기 전용으로 조사한다.
사용자가 명시한 단계·방식을 우선하고 선행 조건만 확인한다. 분류나 이미 승인한 범위의 절차 전환에 별도 승인을 요구하지 않는다.
단축 작업 중 새 요구·설계 또는 API·데이터·권한·호환성 변화가 드러나면 구현을 멈추고 `재분류: … / 근거: … / 재개 단계: …`를 알린다.
spec·plan·tasks를 만들거나 갱신한 뒤 재개한다. 사용자 판단이 필요한 요구 변경만 확인한다. 유효한 기존 작업은 보존한다.
단순 수정에는 새 명세나 worktree를 강제하지 않는다. 국소 버그 수정은 아래 격리·TDD·리뷰·검증 규율을 적용한다.
분류와 검증 결과는 기존 기능의 verification.md 또는 응답·PR·이슈에 남긴다. 구성 검사만으로 실제 분류·실행을 검증했다고 보고하지 않는다.

### 설계에서 명세로 넘긴다

기능 개발은 `brainstorming` → `speckit-constitution` → `speckit-specify` → 선택적 clarify → plan → tasks → 선택적 analyze → implement 순서다.
원칙은 처음 수립하고 이후 기능에서는 기존 constitution을 확인한다. 요구·설계가 이미 충분하면 brainstorming에서 짧게 확인한다.
사용자가 명시적으로 생략한 단계는 이유를 기록한다. 이미 승인한 범위를 다시 승인받지 않는다.

brainstorming의 기본 `writing-plans` 전환 대신 spec-kit으로 넘긴다. 기술 계획은 `plan.md`, 실행 태스크와 완료 상태는 `tasks.md` 하나로 관리한다.
임시 설계는 `docs/superpowers/`에 둘 수 있지만 확정한 내용은 `specs/<feature>/`로 옮긴다. 로컬 문서만을 구현 근거로 남기지 않는다.

### 구현은 Superpowers로 실행한다

`speckit-implement`는 [.specify/implementation-discipline.md](.specify/implementation-discipline.md)를 읽고 다음을 실행한다.

1. `using-git-worktrees`: 코드 수정 전에 격리 환경을 준비하거나 기존 worktree를 확인한다.
2. `subagent-driven-development` 또는 `executing-plans`: 지원 기능과 위임 권한에 맞게 선택해 spec-kit의 `tasks.md`를 실행한다.
3. `test-driven-development`: 실패 테스트 확인 → 최소 구현 → 통과 → 리팩터링을 반복한다.
4. `requesting-code-review`와 `receiving-code-review`: 명세 준수·코드 품질을 검토하고 중요 문제를 해결한다.
5. `verification-before-completion`과 `speckit-converge`: 최신 검사와 성공 기준을 확인한다. 남은 일은 tasks·implement로 돌린다.
6. `finishing-a-development-branch`: 검증 후 병합·PR·유지 등 마무리를 진행한다. 프로젝트의 선형 반영 규칙을 우선한다.

태스크가 막혔거나 예상 밖의 실패가 생기면 `systematic-debugging`을 적용한다.
스킬·서브에이전트가 없으면 구현 규율의 동등한 순차 절차를 쓰고 미실행·대체 실행을 기록한다.

<!-- prettier-ignore-start -->
<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
at specs/002-app-i18n-korean/plan.md
<!-- SPECKIT END -->
<!-- prettier-ignore-end -->

## Engineering principles

- Prefer simple, readable, flat code with minimal indirection.
- Work on bugs a real user hit or would plausibly hit. Don't open a ticket or PR for an edge case found only by reading the code; flag it instead. Security holes and significant billing abuse are the exception.
- Search for existing implementations and installed libraries before creating new helpers or abstractions.
- Abstract when it prevents meaningful drift and makes the result simpler to maintain. Avoid speculative or one-use abstraction layers.
- Keep product data normalized and relationships explicit. Do not encode relational data in JSON or text merely to avoid joins.
- For new application-backed backend functionality, default to: TanStack server function → service → repository.
- Keep schema changes, queries, and mutations compatible with both SQLite and Postgres.
- Use idiomatic TypeScript. Use Zod to validate untrusted data and narrow runtime values at trust boundaries.
- Prefer established project helpers and libraries over hand-rolled implementations.
- Prefer idiomatic TanStack Query, Router, and Form patterns for server state, routing, and submitted forms.
- shadcn components in `src/client/components/ui/` are built on Base UI, not Radix. Compose them with the `render` prop, not `asChild`.
- Specs under `docs/maintainers/specs/` are public design records: what a feature does, how it works, the alternatives considered and why they lost. No line numbers, migration mechanics, test plans, incidents, costs, or internal infrastructure details.

## Every App

OpenSEO also runs behind an Every App Gateway (`AUTH_MODE=everyapp`; how it works is in `docs/maintainers/every-app.md`).

- Before running everyapp, read the everyapp skill. It lives in the platform checkout beside this repository, `../private-every-app/packages/cli/skills/everyapp/SKILL.md`; `everyapp create` copies it into new apps, and this port reads it from there.
- Run the app with `pnpm dev:everyapp` (everyapp dev): both Workers behind a local gateway with a seeded dev user. The keys it needs locally go in `.dev.vars`, written by hand.
- Deploy only through the Every App CLI: `pnpm everyapp install https://github.com/every-app/open-seo` from an Every App checkout (the npm CLI installed here cannot deploy). Never run `cf deploy` or `wrangler deploy` for this mode. `deploy:selfhost` is the other self-hosting path (`pnpm deploy` is the plain `wrangler deploy` of `wrangler.jsonc`) and `deploy:postgres` is app.openseo.so's production deploy; none of them is this one.
- Declare resources (D1, KV, Durable Objects, Workflows, the audit Worker) and settings (`providers`, `capabilities`, `secrets`, each with its need and `why`) in `everyapp.config.ts`; `cloudflare.config.ts` builds the Workers from it.
- The Gateway signs people in: read identity only through the SDK (`src/middleware/ensure-user/everyApp.ts`), never from a client-supplied header or cookie, and treat every route listed under `public` in `everyapp.config.ts` as open to the internet.

## Testing

- Don't add tests just for the sake of it. A test exists to enforce core behavior or a hard-to-spot edge case that could actually occur.
- Keep tests as simple as possible, and always review them looking for simplifications.
- Test behavior at the public entry point. Assert argument forwarding to a mocked collaborator only when that mapping is the contract (billing params, telemetry events).
- Statically import the module under test. `vi.mock` is hoisted, so per-test `await import()` and `vi.resetModules()` are banned unless module-level state must reset — comment why.
- Never re-declare a production class in a test. Import the real one; if the module is too heavy to import, move the class to a leaf module first (see `ga4Errors.ts`, `gscErrors.ts`).
- `beforeEach` sets default mock return values only. Vitest's `clearMocks` already resets call state — no `mockReset`/`mockClear` ceremonies.
- Fixtures contain only the fields the test asserts on or the types require. Shared shapes get a factory with overrides (see `ga4-test-fixtures.ts`, `tool-test-support.ts`); a fixture longer than its test's assertions is a smell.
- One test per invariant. Don't re-test Zod or a library, and don't repeat an output-schema round-trip in every happy path.
- Don't mock ORM builder chains. Test repositories through services or real SQL evaluation; chain mocks break on refactors that change no behavior.
- Don't export a function only so a test can reach it. Test through the public entry point (the service object, tool handler, or workflow); Knip fails CI on the orphaned export.
- Vitest's `clearMocks` clears call history only. A `mockResolvedValue` or `mockImplementation` set inside a test survives into the next one, so every persistent default belongs in `beforeEach`.
- A negative test must fail for the reason its name gives. If a different guard rejects first (hosted mode off, missing auth, an earlier validation), the test proves nothing about the behavior it names.

## Plugin versions

- Bump the OpenSEO plugin version when a PR adds a new MCP tool, adds a new shipped skill, or substantially changes a shipped skill's workflow or instructions. Substantial skill changes include changing its required steps, tool choices, or expected output.
- Routine fixes, refactors, and changes to existing tools' implementation, behavior, schemas, or descriptions do not require a bump. Neither do minor skill edits, internal-only skills, tests, website or app changes, or routine plugin configuration edits. Use judgment for other major plugin changes; do not bump merely because a plugin-related file changed.
- The plugin points at the hosted MCP server, so server changes reach users on deploy without a plugin version bump. When a fix applies to both the app and an MCP tool, ship it to both.
- When a bump is warranted, keep `plugins/openseo/.codex-plugin/plugin.json`, `plugins/openseo/.claude-plugin/plugin.json`, and `plugins/openseo/.cursor-plugin/plugin.json` on the same version. Default to a patch bump unless the maintainer requests a minor or major bump.
- Bump once per PR relative to `origin/main`, not once per edit or tool. For a PR that requires a bump, if main advances the plugin version before merge, update the branch to a version newer than main. Otherwise, keep main's version. The app's `package.json` version follows its separate release process.
- Run `pnpm sync-plugin-skills` after changing a shipped skill and include the updated plugin copy, even when no version bump is needed. Call out plugin version and instruction changes for maintainer review.

## Documentation audience

- `docs/` (except `docs/maintainers/`) and `web/content/docs/` are public, user-facing documentation. Write only material that helps users understand, use, or self-host the product.
- Do not put internal working notes, content briefs, drafts, asset-sourcing notes, implementation logs, or agent handoffs in those directories.
- Use `docs/maintainers/` for engineering decisions, development workflows, and maintenance notes that should be shared and versioned. This directory is tracked in Git but is not part of the user-facing documentation site. Create notes only when requested or useful for future maintenance; never include secrets.
- Write PR descriptions in the `simple-issue-description` format, with no validation logs or per-file changelog. Continue using the dedicated papercut log for repository friction.

## Log papercuts

When small, non-blocking repository friction occurs—a retried tool call, confusing setup step, flaky command, stale cache, misleading error, or non-obvious gotcha—use the `papercuts` skill and append it to `.agents/PAPERCUTS.md` in the moment. Continue the current task. Real bugs and tracked work are not papercuts, and sensitive data must never be logged.

Do not mine an entire session for papercuts or start a broad cleanup unless the user explicitly asks.

## Preserve review learnings

Reviewer context lives in `docs/maintainers/review-guidelines.md`: the hard invariants (tenant scoping, dual-dialect persistence, billing seams, SSRF handling) and the false-positive controls that keep reviewers from flagging intentional behavior. After a merge-ready or other code review verifies a finding, add to that file only when the finding exposes a recurring or high-risk repository invariant that existing context and automated checks do not capture. Do not promote one-off bugs or preferences into permanent review rules.

Changes to `AGENTS.md`, `.claude/CLAUDE.md`, `.agents/skills/**`, `.github/**`, and `docs/maintainers/review-guidelines.md` alter the review control plane and must receive explicit maintainer review. CODEOWNERS requests that review; where repository settings allow, enable GitHub's requirement for code-owner approval.
