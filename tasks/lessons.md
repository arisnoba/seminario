# Lessons

- **매 프레임 목표가 바뀌는 이징**: 시작 시각을 "지금"으로 잡으면 진행률이 항상 0이라 움직이지 않는다. 직전 프레임 시각에서 시작한다. `lib/stretch.test.mjs`가 막아준다.
- **clip-path 전환**: `inset()`에서 `none`으로는 보간되지 않는다. 끝 상태도 `inset(0 0 0%)`로 적는다.
- **브라우저 시각 검증**: 여러 탭을 동시에 캡처하면 배경 탭의 rAF와 전환이 느려져 멈춘 화면이나 검은 canvas가 찍힌다. 애니메이션 캡처는 탭 하나로 한다.
- **backdrop-filter와 view-transition-name**: 블러의 조상에 `view-transition-name`을 붙이면 뒤쪽 화면이 흐려지지 않는다. 이름은 블러와 형제인 글자 요소에 붙인다. 블러는 코드가 아니라 캡처로 확인한다.
- **스크롤 이벤트만 믿는 계산**: 사진은 스크롤이 멈춘 뒤에도 약 1초간 줄어든다. 위치에 기대는 값(글자색 등)은 `STRETCH` 복귀 시간만큼 더 갱신한다. 빠르게 스크롤해 사진 끝 근처에서 멈춘 뒤 확인한다.
- **아직 열리지 않은 사진**: `[data-reveal]` 사진은 투명해도 `getBoundingClientRect`로는 자리를 차지한다. 보이는지 판단할 때는 `clip-path`를 함께 본다. 화면을 단번에 건너뛰는 경우(End 키, 스크롤바)도 시험한다.
- **HTTPie가 끝나지 않음**: 터미널이 아닌 곳에서 `http`는 표준입력을 기다린다. `--ignore-stdin`과 `--timeout`을 붙인다.
- **dnd-kit 드래그 시험**: 페이지 안에서 만든 PointerEvent로는 드래그가 시작되지 않는다. CDP `Input.dispatchTouchEvent`로 실제 터치를 보낸다.
- **휴대폰에서 개발 서버가 "불러오는 중"에 멈춤**: Next가 localhost 밖의 주소를 막는다. `allowedDevOrigins`에 이 컴퓨터의 LAN 주소를 넣는다 (`next.config.ts`). localhost 확인만으로는 드러나지 않는다.
- **HTTPS가 아닌 LAN 주소**: `crypto.randomUUID`가 없다. `lib/admin/new-id.ts`를 쓴다.
- **hover 효과 시험**: 페이지를 열고 2.5초 안에만 시험하면 `leftAt = 0`인 첫 상태의 오류가 가려진다. 3초 이상 기다린 뒤와 다른 사진을 거친 뒤에도 hover하고, canvas가 붙었는지가 아니라 픽셀이 사진과 같은지 본다.
- **터치에서 레이아웃을 움직이는 효과**: 손가락이 화면을 직접 잡고 있어 벽 전체를 늘리면 사진이 손에서 미끄러진다. 레퍼런스를 따라 할 때는 휴대폰용 분기까지 읽는다.
- **비율이 다른 View Transition**: `::view-transition-old/new`는 기본이 `overflow: visible`이라 `object-fit: cover`만으로는 넘친 부분이 틀 밖에 보인다. `overflow: clip`을 함께 쓴다. 애니메이션을 중간에 멈추고 캡처해야 드러난다.
- **Node 테스트는 통과하는데 Next 서버에서 실패**: Next가 `fetch`를 감싸서 `Request` 본문이 스트림이 되고(업로드 411), 응답 본문 `cancel()`이 끝나지 않는다. 원래 본문으로 `fetch`하고, 버릴 본문은 끝까지 읽는다. 외부 API 연동은 실행 중인 서버를 거쳐서도 확인한다.
- **배포 도메인**: `www.seminario.kr`은 `seminario.kr`로 308 이동한다 (2026-12-28 변경). CORS `AllowedOrigins`, `BETTER_AUTH_URL`, OAuth redirect URI를 안내하기 전에 `curl`로 최종 주소를 확인한다.
- **R2 CORS를 나중에 추가하면**: 그 전에 `media.seminario.kr`에서 받은 응답은 CORS 헤더 없이 Cloudflare에 캐시된다. CORS 규칙을 먼저 넣고 파일을 요청하며, 이미 요청했다면 캐시를 purge한다.
- **뒤로가기 전환이 원격에서만 "틱" 바뀜**: 개발 서버는 bfcache가 없어 메인이 새로 열리며 등장 모션이 전환 누락을 가린다. 전환은 `next build && next start`에서도 확인하고, 상세를 끝까지 내린 상태에서 뒤로 간다.
- **Safari에서 애니메이션이 끝날 때 사진이 좌우로 1~2px 튐**: `transform`이 있다가 없어지면 픽셀 위치가 다시 계산된다. 올라오는 움직임은 `top`으로, 늘리는 요소는 평소에도 `scaleY(1.00001)`로 둔다. 실제 Mac Safari는 `scaleY(1)`을 변형 없음으로 취급해 시뮬레이터에서 통과해도 튄다. `will-change`는 효과가 없었다. Playwright WebKit 캡처로는 안 보이며, iOS 시뮬레이터 `simctl io recordVideo` 영상의 프레임을 비교해서 확인한다.
