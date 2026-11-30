## 프로젝트 검토

- 시작 브랜치와 기준 커밋:
- 관련 프로젝트 지침(에이전트 문맥 파일, 운영 문서)과 필요한 스킬:
- 영역별 변경을 나눌 방법:
- worktree 준비·재사용 방법과 새 환경으로 전달할 명세 커밋:
- Superpowers 실행 방식(subagent-driven-development 또는 executing-plans), 태스크 ID·의존성 전달 방법:
- 명세 준수·코드 품질 리뷰 방법과 독립 리뷰 지원 여부:
- 원본 충돌 가능성과 포크가 수정한 원본 소유 파일에 대한 영향:
- 두 DB 방언(SQLite·Postgres) 영향과 스키마·마이그레이션(`pnpm db:generate`) 필요 여부:
- `docs/maintainers/review-guidelines.md`의 불변 조건(테넌트 범위, 과금 경계, SSRF 처리) 영향:
- MCP 도구·배포 스킬 변경에 따른 플러그인 버전 올림과 `pnpm sync-plugin-skills` 필요 여부:
- 실행 모드(호스팅, 셀프호스트, Docker standalone, Every App) 중 영향을 받는 모드와 모드별 검증:
- 기준선·품질 게이트·종단 검증 명령:
- 개인 경로 없이 다른 체크아웃에서 재현할 방법:
