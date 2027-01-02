# 디자인 개편: 흰 배경, 여백 그룹핑, 사진 모션

## 결정
- 레퍼런스: 홈 hannahmiles.com, 효과와 나머지 페이지 iamconorrafferty.com
- 배경은 흰색만, 구분선 없이 여백으로 그룹핑, 큰 글자는 홈과 Contact에만
- 홈 배열: 같은 너비 4열, 짝수 열만 아래로 (높이 변주)
- 스크롤 늘어남 25%(레퍼런스와 동일), hover 물결 1.5배 (`lib/stretch.ts`, `lib/photo-ripple.ts`). 상세페이지는 둘 다 60% (`components/photo-stream.tsx`)
- 터치 기기에서는 레이아웃을 고정하고 프레임 안의 사진만 늘린다. 레퍼런스 /vault의 휴대폰 방식과 수치 (`lib/photo-stretch.ts`)
- 사진은 한 화면 앞에서 미리 받고, 디코딩이 끝나고 화면에 들어오면 열림 (`lib/photo-reveal.ts`)
- 상단 메뉴는 모든 페이지에서 고정, 색 없는 블러 6겹(soiaa.com 수치), 글자는 뒤 사진 밝기에 따라 검정/흰색 (`lib/ink.ts`, `lib/header-ink.ts`). 홈도 왼쪽은 SEMINARIO 워드마크
- 좌우 여백은 전 페이지 공통 `--edge`, 최대 48px
- Archive 행 간격은 링크 안쪽 패딩으로 (hover가 끊기지 않게)
- 큰 글자(홈 이름, 워드마크, Contact) 서체: Adobe Fonts `cofo-cinema1909` 100, 불러오지 못하면 Oranienbaum. 파비콘은 Oranienbaum 그대로

## 남은 일
- [ ] 상세 사진 원본을 고해상도로 교체 (현재 cover 587x887)

# 관리자 프론트 (`/admin`)

## 결정
- 저장소는 R2(사진, MP4), DB는 Neon, 로그인은 Google 허용 목록 방식을 후보로 둔다. 지금은 연결하지 않고 개발 서버의 `.data/`에 저장한다
- 교체 지점은 `lib/server/content-store.ts`. 관리자 API와 공개 화면이 모두 이 파일로 읽고 쓴다
- 로그인이 생기기 전까지 관리자는 개발 서버에서만 연다 (`lib/server/admin-access.ts`)
- 노출은 메인 / 아카이브만 / 비공개 세 가지. 첫 번째 사진이 대표이자 hover 이미지
- 크레딧은 캡션 원문을 그대로 저장하고 보여줄 때 해석한다 (`lib/credits.ts`)
- Tailwind와 shadcn은 `app/(admin)`에만. 공개 화면은 `app/(site)`로 옮겼다

## 남은 일
- [x] Google 로그인 (아래)
- [ ] Neon, R2 연결과 업로드 진행률
- [x] 공개 화면이 관리자 데이터를 읽게 하기: 상세페이지의 사진 수 제한 해제와 영상 재생, 크레딧 그룹
- [x] 저장 후 바뀐 공개 페이지만 다시 생성 (`lib/stale-paths.ts`). test 100개, typecheck, lint, 복사본 프로덕션 빌드에서 저장·비공개 확인
- [x] 아카이브만 노출하는 프로젝트의 링크와 상세페이지 제거, 휴대폰에서는 탭하면 이미지 표시
- [ ] 실제 iPhone에서 사진 선택과 드래그, 스크롤 늘어남 확인
- [ ] 이전 브라우저 저장분을 다 옮기면 `lib/admin/browser-import.ts`와 배너 삭제

# 인스타그램 적재

## 결정
- `node scripts/import-instagram.mjs`로 `public/portfolio`의 게시글을 전부 비공개로 적재한다. ID는 게시글 코드
- 다시 실행해도 관리자에서 고치거나 지운 항목은 건드리지 않는다 (`.data/instagram-import.json`과 비교)
- 계정 이름은 `data/instagram-accounts.csv`에서 읽는다. 모르는 값은 추측하지 않고 비워둔다
- 아티스트가 없으면 클라이언트(매체, 브랜드)가 대표 이름이 된다. 이때 제목은 없어도 된다
- 페이지 주소는 첫 저장이 아니라 처음 공개할 때 정한다
- 영상은 화면에 보일 때만 무음으로 자동재생한다. 방문자가 멈추면 다시 틀지 않고, 동작 줄이기 설정에서는 재생하지 않는다 (`components/use-autoplay.ts`)

## 남은 일
- [ ] 이름표의 빈칸을 채우고 다시 적재
- [ ] 배포 전에 `public/portfolio`를 `public` 밖으로 옮기기
- [ ] 공개할 작업을 정한 뒤 샘플 프로젝트 6개 삭제
- [ ] 실제 iPhone에서 자동재생 확인, VP9 영상 21개를 H.264로 변환

# 검색과 공유 (SEO, GEO)

## 결정
- 사이트 주소와 소개 문구는 `data/seo.ts`, 태그와 구조화 데이터 생성은 `lib/seo.ts`
- `site.prototype`이 `true`인 동안 모든 페이지에 `noindex`. robots.txt로 막으면 `noindex`를 읽지 못하므로 막지 않는다
- 헤어 담당자는 촬영 전체의 제작자가 아니므로 구조화 데이터에서 `creator`가 아니라 `contributor`

## 남은 일
- [ ] `data/seo.ts`, `data/about.ts`(사진, 전문 분야, 작업 방식, 조건)와 `site.email`을 실제 값으로 교체한 뒤 `site.prototype`을 `false`로
- [ ] 제목이 같은 상세페이지 정리 (125개 중 104개)
- [ ] 배포 후 Search Console 등록, Rich Results Test 확인

# 로딩과 스크롤 성능

## 결정
- 버벅임의 원인은 원본 크기 사진(커버 125장 59MB)과 스쳐 지나가는 영상의 재생 시작. 확대 효과와 블러는 영향 없음
- 사진은 `Portrait`의 `sizes`에 맞춰 축소본(`/media/<이름>-640.webp`, `-1280.webp`)으로 제공. 영상은 스크롤이 느려진 뒤 재생
- 화면을 막는 로딩 화면은 넣지 않음. 배경의 SEMINARIO가 사진과 같은 방식으로 먼저 열린다

## 남은 일
- [x] Vercel 이미지 변환은 쓰지 않음 (2027-01-02): Hobby 한도(변환 5K, 캐시 쓰기 100K)를 넘겨 사진이 402로 깨졌다. 축소본은 처음 요청될 때 서버가 만들어 R2에 저장 (`lib/server/photo-variant.ts`)
- [ ] 배포 후 실제 네트워크와 휴대폰에서 다시 측정

# R2 파일 저장소 연결

## 결정
- DB는 Neon, 파일은 R2. 배포처는 배포 직전에 정한다
- 저장되는 주소는 `/media/<이름>` 그대로. 서버가 R2에서 읽어 전달하므로 버킷은 비공개여도 된다
- `MEDIA_STORAGE=r2`일 때만 R2, 아니면 `.data/files`. 키만 넣었을 때는 전환하지 않는다 (파일 이전이 먼저)

## 할 일
- [x] `lib/server/r2.ts`와 테스트
- [x] `content-store.ts`, `/media/[name]` 연결
- [x] 기존 파일 이전 (`scripts/upload-media.mjs`): 1,491개, 실패 0. `MEDIA_STORAGE=r2` 켬
- [x] 검증: test 79개, typecheck, lint, 개발 서버에서 업로드·조회·404·416
- [ ] 인스타그램을 다시 적재하면 `upload-media.mjs`도 다시 실행
- [x] Neon 연결 (아래)
- [x] 브라우저에서 R2로 직접 업로드: `/api/admin/uploads`가 10분짜리 서명 주소(종류·크기 고정)를 발급. 막히면 서버 업로드로 대신함 (`lib/admin/repository.ts`)
- [x] 버킷 CORS 규칙 추가, `localhost:3000` 실제 브라우저에서 6MB 직접 업로드 확인
- [ ] CORS에 `https://www.seminario.kr`(실제 주소)와 `dev` 프리뷰 주소 추가
- [ ] Vercel 환경 변수(Production·Preview) 설정 후 재배포. 지금 배포본은 예시 프로젝트를 보여줌
- [x] Vercel 함수 리전 `sin1` (대시보드에서 변경, 재배포 뒤 적용)
- [x] 영상은 `media.seminario.kr`로 307 (`lib/media-redirects.ts`, `R2_PUBLIC_URL`이 있을 때만). 전환 효과가 영상 화면을 읽으므로 `crossOrigin` 지정
- [x] 버킷 CORS에 GET·HEAD 추가, Vercel에 `R2_PUBLIC_URL` 추가. 로컬 브라우저에서 재생·전환 확인
- [ ] CORS 추가 전에 요청한 영상은 헤더 없이 캐시에 남음(4시간). `media.seminario.kr` 캐시 purge
- 속도: 이 회선에서는 Cloudflare가 `LAX`에서 응답해 시작은 0.2초쯤 늦고, 27MB 전체 받기는 2.7~3.4초(서버 경유는 1.6~12초)
- [ ] (배포 전) 공개 도메인으로 직접 전달

# Neon 연결

## 결정
- 전체 콘텐츠를 `content` 테이블의 `jsonb` 한 행에 저장 (0.5MB, 편집자 1명). 버전이 바뀌었으면 최신 내용에 다시 적용 (`lib/server/content-document.ts`)
- `CONTENT_STORAGE=neon`일 때만 Neon, 아니면 `.data/content.json`
- `.data/content.json`은 전환 시점의 백업으로 남고 더는 갱신되지 않는다

## 결과
- [x] `scripts/upload-content.mjs`로 이전: 프로젝트 249, 임시저장 2, 파일과 일치
- [x] test 84개, typecheck, lint. 실제 DB 동시 저장, 개발 서버에서 임시저장 생성·삭제

## 남은 일
- [ ] (보류) `scripts/import-instagram.mjs`는 로컬 파일에만 쓴다. 평소에는 쓰지 않고, 밀린 게시글을 다시 적재할 일이 생기면 먼저 DB를 읽고 쓰도록 바꾸고 R2 업로드까지 실행
- [ ] 배포 환경에 `CONTENT_STORAGE`, `MEDIA_STORAGE` 설정

# Google 로그인

## 결정
- Better Auth, DB 없이 암호화 쿠키 세션. `ADMIN_EMAILS`의 인증된 주소만 (`lib/server/admin-policy.ts`), 화면과 API가 매 요청 확인
- 개발 서버는 로그인 없이, `ADMIN_LOGIN=on`일 때만 로그인. 배포 환경에서 설정이 빠지면 관리자는 404

## 결과
- [x] test 88개, typecheck, lint, build. 개발·프로덕션 서버에서 401/404/리디렉션, Google이 리디렉션 URI 수락
- [ ] 실제 Google 계정으로 로그인, 허용되지 않은 계정 거절, 로그아웃 확인

## 남은 일
- [ ] 배포 환경: `BETTER_AUTH_URL=https://seminario.kr`, 새 `BETTER_AUTH_SECRET`, `GOOGLE_*`, `ADMIN_EMAILS`
