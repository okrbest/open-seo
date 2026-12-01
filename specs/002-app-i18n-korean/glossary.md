# 한국어 번역 지침과 용어집

`src/i18n/locales/ko.json`을 쓰거나 고칠 때 이 문서를 따른다. 원본이 문구를 더하면 같은 지침으로 번역한다.

## 문체

- **버튼, 메뉴, 탭, 표 머리글, 라벨**: 짧은 명사나 동사 어간으로 쓴다. "저장", "삭제", "키워드 추가", "내보내기".
- **설명, 안내, 빈 상태 문구**: 합니다체로 쓴다. "~합니다", "~하세요". 반말과 "~해요"는 쓰지 않는다.
- **오류 문구**: 무엇이 안 됐는지 먼저 쓰고 할 일을 붙인다. "저장하지 못했습니다. 다시 시도해 주세요."
- **진행 중 표시**: "저장 중…", "불러오는 중…". 원문의 말줄임표(`…` 또는 `...`)를 그대로 둔다.
- **질문과 확인**: "이 프로젝트를 삭제할까요?"
- 화면이 좁으므로 원문보다 길어지지 않게 쓴다. 직역보다 화면에서 자연스러운 말을 고른다.
- 문장 부호, 줄바꿈, 따옴표의 종류는 원문을 따른다. 원문 끝에 마침표가 없으면 붙이지 않는다.
- "you"와 "your"는 옮기지 않는다. "Your projects"는 "내 프로젝트"나 "프로젝트"로 쓴다.

## 자리표시

- `{0}`, `{1}`은 값이 들어가는 자리이고 `<0/>`, `<1/>`은 아이콘이나 링크 같은 요소가 들어가는 자리다. 번호를 바꾸지 않는다.
- 어순에 맞게 자리를 옮길 수 있다. `Found <0/> results` → `결과 <0/>개`.
- 영어의 복수형 접미사만 담는 값 자리표시(`{n}`)는 뺄 수 있다. `{0} keyword{1}` → `키워드 {0}개`. 요소 자리표시(`<n/>`)는 빼지 않는다.
- 원문에 없는 자리표시를 만들지 않는다.
- 맨 앞의 `<0/>`은 대부분 아이콘이다. `<0/>Add` → `<0/>추가`.

## 번역하지 않는 것

값을 원문과 똑같이 적는다. 빈 값으로 두면 미번역으로 집계된다.

- 제품과 서비스의 이름: OpenSEO, SAM, Google Search Console, Google Analytics, DataForSEO, OpenRouter, Every App, Cloudflare, ChatGPT, Claude, Cursor, Codex, Stripe, Discord, Shopify.
- 업계에서 약어 그대로 쓰는 지표: SEO, SERP, CPC, CTR, KD, DA, GSC, GA4, LCP, CLS, INP, TTFB, FCP, TBT, URL, API, MCP, CSV, PDF, H1.
- 코드, 명령, 환경 변수, 경로, 예시 URL, 예시 도메인.
- 문맥 없이 조각만 있는 영어 문법 요소: `s`, `es`, `was`, `were`, `to`.

## 용어

| 영어                                                      | 한국어                                           |
| --------------------------------------------------------- | ------------------------------------------------ |
| dashboard                                                 | 대시보드                                         |
| project                                                   | 프로젝트                                         |
| workspace                                                 | 워크스페이스                                     |
| organization                                              | 조직                                             |
| member / owner / admin                                    | 멤버 / 소유자 / 관리자                           |
| invite / invitation                                       | 초대                                             |
| settings                                                  | 설정                                             |
| integrations                                              | 연동                                             |
| connect / disconnect / reconnect                          | 연결 / 연결 해제 / 다시 연결                     |
| sign in / sign out / sign up                              | 로그인 / 로그아웃 / 가입                         |
| billing                                                   | 결제                                             |
| plan                                                      | 요금제                                           |
| subscription / subscribe                                  | 구독 / 구독하기                                  |
| credits / top-up                                          | 크레딧 / 충전                                    |
| usage                                                     | 사용량                                           |
| invoice                                                   | 청구서                                           |
| keyword                                                   | 키워드                                           |
| keyword research                                          | 키워드 조사                                      |
| saved keywords                                            | 저장한 키워드                                    |
| search volume / volume                                    | 검색량                                           |
| keyword difficulty / difficulty                           | 키워드 난이도 / 난이도                           |
| search intent / intent                                    | 검색 의도                                        |
| informational / commercial / transactional / navigational | 정보형 / 상업형 / 거래형 / 탐색형                |
| rank tracking                                             | 순위 추적                                        |
| rank / position / ranking                                 | 순위                                             |
| impressions / clicks                                      | 노출수 / 클릭수                                  |
| query                                                     | 검색어                                           |
| domain overview                                           | 도메인 개요                                      |
| backlinks                                                 | 백링크                                           |
| referring domains                                         | 참조 도메인                                      |
| anchor                                                    | 앵커 텍스트                                      |
| dofollow / nofollow                                       | dofollow / nofollow                              |
| competitor                                                | 경쟁사                                           |
| site audit                                                | 사이트 감사                                      |
| crawl / crawling                                          | 크롤링                                           |
| issue / severity                                          | 문제 / 심각도                                    |
| critical / warning / info                                 | 심각 / 경고 / 정보                               |
| local SEO                                                 | 로컬 SEO                                         |
| location / country / language                             | 위치 / 국가 / 언어                               |
| device / desktop / mobile / tablet                        | 기기 / 데스크톱 / 모바일 / 태블릿                |
| AI visibility                                             | AI 가시성                                        |
| prompt / prompt research / prompt tracking                | 프롬프트 / 프롬프트 조사 / 프롬프트 추적         |
| mentions / citations                                      | 언급 / 인용                                      |
| share of voice                                            | 점유율                                           |
| brand / branded / non-branded                             | 브랜드 / 브랜드 검색 / 비브랜드 검색             |
| report                                                    | 보고서                                           |
| schedule / scheduled                                      | 일정 / 예약됨                                    |
| daily / weekly / monthly / yearly                         | 매일 / 매주 / 매월 / 매년                        |
| export / import                                           | 내보내기 / 가져오기                              |
| filter / sort / search                                    | 필터 / 정렬 / 검색                               |
| save / cancel / delete / remove / edit / add / create     | 저장 / 취소 / 삭제 / 제거 / 수정 / 추가 / 만들기 |
| copy / copied                                             | 복사 / 복사됨                                    |
| refresh / retry                                           | 새로 고침 / 다시 시도                            |
| loading                                                   | 불러오는 중                                      |
| theme / light / dark / system                             | 테마 / 라이트 / 다크 / 시스템                    |
| API key                                                   | API 키                                           |
| self-host / self-hosted                                   | 셀프호스팅                                       |
| Jan … Dec (월 약어)                                       | 1월 … 12월                                       |
