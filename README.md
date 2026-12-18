# SEMINARIO

앨범, 뮤직비디오, 패션 화보, 캠페인 헤어 작업을 소개하는 포트폴리오 프로토타입입니다.

## 실행

Node.js 22 환경에서 아래 명령을 실행합니다.

```sh
npm ci
npm run dev -- --hostname 0.0.0.0 --port 4173
```

컴퓨터에서는 `http://localhost:4173`을 열고, 스마트폰에서는 같은 Wi-Fi에 연결한 뒤 `http://<컴퓨터의 내부 IP>:4173`을 엽니다.

## 프로젝트 자료 교체

- [data/projects.ts](data/projects.ts)의 배열 순서로 Index에 모든 작업을 표시합니다. `featured: true`를 지정한 작업만 같은 순서로 홈 커버에 표시합니다. `slug`는 고유 상세 URL에 쓰입니다.
- 프로토타입에서는 홈 스크롤 확인을 위해 대표 컷을 `site.coverPreviewRepeats`만큼 반복합니다. 실제 작업 목록과 상세 URL은 프로젝트마다 하나씩 생성합니다.
- `cover`, `silhouette`, `texture`에 이미지 경로, 대체 텍스트, 초점 위치를 지정합니다. 모바일에서 별도 크롭을 쓰려면 `mobileCover`를, 같은 이미지의 모바일 초점만 조정하려면 `mobilePosition`을 지정합니다. 커버와 상세 첫 컷은 같은 사진과 초점을 공유합니다.
- `instagramUrl`에는 실제 게시물 또는 릴스의 원본 URL을 넣습니다. 자료가 없는 가상 프로젝트에서는 원본이 없다는 상태를 표시합니다.
- `site.email`을 협업 이메일로 교체합니다. 실제 작업으로 교체를 마치면 `site.prototype`을 `false`로 변경합니다.

## 검증 명령

```sh
npm run lint
npm run typecheck
npm run build
```
