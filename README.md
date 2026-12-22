# SEMINARIO

앨범, 뮤직비디오, 패션 화보, 캠페인 헤어 작업을 소개하는 포트폴리오 프로토타입입니다.

## 실행

Node.js 22 환경에서 아래 명령을 실행합니다.

```sh
npm ci
npm run dev -- --hostname 0.0.0.0 --port 4173
```

컴퓨터에서는 `http://localhost:4173`을 열고, 스마트폰에서는 같은 Wi-Fi에 연결한 뒤 `http://<컴퓨터의 내부 IP>:4173`을 엽니다.

## 프로젝트 관리

`/admin`에서 프로젝트를 올리고 순서와 노출 위치를 정하면 공개 화면에 바로 반영됩니다. 같은 Wi-Fi의 스마트폰에서도 쓸 수 있습니다.

- 메인에 노출한 프로젝트만 홈과 상세페이지에 나옵니다. 아카이브 전용은 Archive 목록과 이미지만, 비공개는 어디에도 나오지 않습니다.
- 내용과 파일은 `.data/`에 저장됩니다. git에 올라가지 않으니 필요하면 따로 백업합니다. 저장한 내용이 없으면 [data/projects.ts](data/projects.ts)의 예시를 보여줍니다.
- 아직 로그인이 없어 관리자는 개발 서버에서만 열립니다. 배포된 사이트에서는 404입니다. 개발 서버에서는 같은 네트워크의 누구나 수정할 수 있으니 공용 Wi-Fi에서는 켜지 않습니다.
- 홈 스크롤 확인을 위해 대표 컷을 `site.coverPreviewRepeats`만큼 반복합니다. 실제 작업으로 교체를 마치면 `site.prototype`을 `false`로 변경합니다.
- `site.email`을 협업 이메일로 교체합니다.
- 검색과 공유에 쓰는 주소, 소개, 프로필은 [data/seo.ts](data/seo.ts)에, About 페이지의 사진과 글은 [data/about.ts](data/about.ts)에 있습니다. 지금은 모두 더미 값입니다. `site.prototype`이 `true`인 동안은 검색에 노출되지 않습니다(`noindex`).

## 검증 명령

```sh
npm run lint
npm run typecheck
npm run build
```
