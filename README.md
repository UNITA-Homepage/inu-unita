# 인천대학교 UNITA 홈페이지

React, TypeScript, Vite, Tailwind CSS, Motion 기반의 동아리 소개 사이트입니다.

## 실행

```sh
npm ci
npm run dev
```

`npm run check`로 타입을 확인하고 `npm run build`로 배포용 `dist/`를 생성합니다.
Vercel 프로젝트의 루트는 이 저장소의 최상위 폴더입니다. `vercel.json`에서 섹션, 전체 목록과 상세 주소의 직접 접속을 처리합니다.

## 구글 검색과 링크 미리보기

`npm run build`가 홈, 전체 목록, 뉴스, 프로젝트의 HTML과 `sitemap.xml`, `robots.txt`를 생성합니다. 새 글을 추가하면 다음 배포 때 사이트맵에 자동으로 포함됩니다. 홈의 섹션 이동 주소와 필터, 영상 팝업은 별도 검색 결과로 등록하지 않습니다.

- 뉴스의 첫 문단과 첫 사진, 프로젝트의 작업 목록과 대표 사진이 각 페이지의 설명과 공유 이미지에 사용됩니다.
- 운영 도메인을 바꿀 때는 [Seo.tsx](src/Seo.tsx)의 `origin`을 새 주소로 변경하고 Search Console에서 새 주소의 소유권과 사이트맵을 확인하세요.
- `public/google8f69d2d15b942c51.html`은 구글 소유권 확인 파일입니다. 파일 이름과 내용을 유지하세요.

## 운영자용 빠른 수정

홈 구성과 모집 링크는 [site.json](src/content/site.json)에서 바꿉니다. 큰따옴표와 쉼표를 유지하세요.

| 변경할 내용 | 수정할 값 |
| --- | --- |
| 모집 시작 | `applyUrl`의 빈 따옴표 안에 응답자용 네이버 폼 공유 주소를 붙여 넣습니다. 주소는 `https://`로 시작해야 합니다. |
| 모집 종료 | `"applyUrl": ""`로 되돌리면 지원 버튼이 사라지고 ‘현재는 모집 기간이 아닙니다.’가 표시됩니다. |
| 홈 프로젝트와 순서 | `featuredProjects`에 [projects.json](src/content/projects.json)의 `id`를 원하는 순서로 넣습니다. 이 목록에서 빼도 전체 프로젝트에는 남습니다. |
| 홈 뉴스 개수 | `newsLimit`에 표시할 총 건수를 적습니다. 현재는 4건입니다. |
| 홈 뉴스 고정 | `pinnedNews`에 [news.json](src/content/news.json)의 `slug`를 순서대로 넣습니다. 예를 들어 `["physical-ai-challenge"]`로 지정하면 이 기사와 최신 3건이 보입니다. 고정 해제는 `[]`입니다. |
| 새 팀 추가 | `teams`에 팀 코드와 화면에 표시할 이름을 추가합니다. 각 프로젝트의 `team`에 같은 코드를 씁니다. |

주소를 저장한 뒤 사이트를 다시 배포해야 공개 화면에 반영됩니다. 모집 시작 전에는 로그인하지 않은 창에서도 폼이 원하는 방식으로 열리는지 확인하세요.

### 프로젝트 추가

[projects.json](src/content/projects.json)의 배열 안에 항목을 추가합니다. 전체 목록은 파일 순서대로 한 페이지에 6개씩 표시합니다. 아래는 기존 ERP42 항목을 줄인 예시입니다. 새 프로젝트는 다른 `id`를 쓰세요.

```json
{
  "id": "erp42",
  "team": "driving",
  "title": "ERP42 자율주행",
  "image": "erp42",
  "alt": "실내 주행 코스의 ERP42 차량",
  "highlights": ["카메라 4대와 3D 라이다 간 좌표계 보정", "GPS 경로 추종 및 장애물 회피 주행 시험"]
}
```

- 사진 경로는 `public/images/` 아래에서 `.webp`를 뺀 값입니다. 여러 장이면 `gallery`에 `image`와 `alt`를 한 쌍씩 추가합니다. 실습 영상과 자료는 `links`에 `label`과 `url`을 넣습니다. 작업과 시험은 짧은 명사형 목록으로 작성합니다.
- 홈에서는 선택한 항목의 팀별 첫 프로젝트에 메뉴가 연결됩니다. 아동용 전동차와 시뮬레이터는 `ride-on` 하나로 관리합니다.

### 뉴스 추가

[news.json](src/content/news.json)에 항목을 추가합니다. 아래는 기존 기사의 필드 예시입니다. `slug`는 기사마다 다르게 정하세요.

```json
{
  "slug": "ros2-basics",
  "date": "2025-12-26",
  "category": "교육",
  "title": "ROS 2로 시작하는 첫 모의 주행",
  "paragraphs": ["겨울방학 첫 기본 교육에서는 시뮬레이터 속 아동용 전동차를 직접 움직이며 자율주행의 기본 구조를 익혔습니다."],
  "related": "ride-on"
}
```

- 날짜는 `YYYY-MM-DD`, 월만 확인된 경우 `YYYY-MM`으로 입력합니다. 전체 뉴스는 최신순으로 한 페이지에 8건씩 표시합니다. 새 분류는 목록 필터에 자동으로 추가됩니다. 첫 화면 아래의 최근 소식은 홈 News와 같은 순서로 2초마다 바뀝니다. 마우스를 올리거나 키보드로 선택하면 멈춥니다. 배경 일시정지 버튼으로 자동 전환도 함께 멈출 수 있습니다. 기사 하단의 이전 기사와 다음 기사는 고정 여부와 관계없이 날짜순입니다.
- `related`는 연결할 프로젝트의 `id`입니다. 현장 사진은 `photos`에 `image`와 `alt`를, 외부 원문은 `source`와 `sourceLabel`에 주소와 링크 이름을 넣습니다. 자료가 없는 선택 항목은 생략합니다.

### 수정 후 확인

1. `id`와 `slug`에는 영문 소문자, 숫자, 하이픈을 사용합니다. 기존 주소가 바뀌므로 공개 후에는 유지하세요. `all`은 전체 목록에 사용됩니다.
2. `npm run check:content`로 중복 주소, 누락된 사진, 관련 글, 홈 배치 설정을 확인합니다. `npm run build`도 같은 검사를 거칩니다.
3. `npm run dev`에서 홈, `/project/all`, `/news/all`, `/footage/all`, `/apply`를 확인합니다. 상세 주소는 `/project/<id>`, `/news/<slug>`입니다. 홈에서 빠진 프로젝트의 기존 `/project#<id>` 링크는 상세 화면으로 연결됩니다.

### Footage 영상 추가

1. `public/video/footage/<id>.mp4`에 웹용 영상, `public/images/footage/<id>.webp`에 가로 16:9 표지를 넣습니다. 기존 영상은 H.264 MP4로 저장했고, 원본에 담긴 주변 대화는 공개용 사본에서 제외했습니다.
2. [footage.json](src/content/footage.json)에 아래와 같이 등록합니다. `seconds`는 초 단위 재생 시간입니다. 세로 영상에만 `"portrait": true`를 추가합니다.

```json
{ "id": "erp42-cones", "title": "ERP42 콘 회피 주행", "seconds": 12 }
```

3. 배열 순서가 홈과 전체 영상의 순서입니다. `npm run check`로 중복 ID와 파일 누락을 검사한 뒤 `/footage`와 `/footage/all`에서 재생해 보세요. 영상별 주소는 `/footage?video=<id>`입니다. 목록에서는 표지만 읽고 플레이어를 열 때 해당 영상 하나를 불러옵니다.

### 상세 화면 복귀

상단 메뉴는 해당 섹션으로 이동합니다. 상세 본문 왼쪽 위 화살표는 들어온 화면과 선택한 항목으로 돌아갑니다. 새 내부 링크를 추가할 때는 스크롤 중 주소가 실제 섹션과 다를 수 있으므로 출발 섹션의 `url`과 `label`을 `state.origin`에 지정합니다. 이전 기사와 다음 기사는 같은 출발지를 유지합니다. 직접 연 상세 주소에서는 전체 목록으로 돌아갑니다.

## 영상과 사진

- `public/video/unita-driving.mp4`는 동아리가 제공한 실내 주행 영상 두 편과 대회 영상을 편집한 파일입니다. 일부 대화 구간에는 같은 촬영본의 다른 현장음을 사용했습니다. 선택형 한국어 자막은 `public/video/unita-driving.ko.vtt`, 포스터는 `public/images/demo.webp`입니다.
- 동아리에서 제공한 로고와 인물 사진을 사용했습니다. 홈 배경과 프로젝트 삽화는 소개용으로 생성한 이미지입니다. 활동 사진과 프로젝트 실물 사진은 동아리가 제공한 두 PDF에서 가져왔습니다.
- `public/images/events/`의 사진과 대회 기록은 46쪽 자료를 기준으로 합니다. ERP42는 1~4쪽, KAIST는 4~6쪽, 로보컵은 6~9쪽, 인하대 캡스톤은 9~14쪽, RoboRacer는 14~19쪽, 피지컬 AI 챌린지는 19~25쪽, AI 모빌리티는 26~31쪽, AutoRace는 31~34쪽, 로봇팔 실습은 45~46쪽입니다. 행사 기간이 명확한 새 소식은 마지막 날을 기준으로 삼았습니다. AutoRace는 전시 기간만 확인돼 월까지 표시합니다.

## Members 부원 명단

[members.json](src/content/members.json)의 `groups`에서 자율주행, 로봇팔, 졸업생 중 해당하는 그룹의 `profiles`에 공개에 동의한 부원을 추가합니다. 대회 참가 명단과 별도로 관리합니다. 그룹은 파일 순서대로, 각 그룹 안에서는 이름순으로 표시됩니다. 홈에서는 그룹별로 넘겨 볼 수 있고 전체 명단(`/members/all`)에서는 그룹을 선택하거나 이름, 학과, 관심 분야, 소속, 직책으로 검색할 수 있습니다.

```json
{
  "id": "member-01",
  "name": "예시 이름",
  "department": "전기공학과",
  "interests": ["로봇 제어", "ROS 2"],
  "portrait": "member-01.webp"
}
```

- `id`는 중복되지 않는 영문 소문자, 숫자, 하이픈 조합을 사용합니다. 관심 분야는 한 항목씩 따옴표로 구분합니다.
- 사진은 `public/images/members/`에 넣습니다. 화면 비율은 가로 3, 세로 4입니다. 필요하면 `portraitPosition`으로 사진 위치를, `portraitScale`과 `portraitOrigin`으로 확대 배율과 기준점을 조절합니다. `portrait`를 생략하면 동아리 로고가 표시됩니다.
- 소속은 `affiliation`, 직책은 `role`에 적습니다. People 후기에 표시할 문구는 `people.json`의 `reviews`에서 별도로 관리합니다. 졸업할 때 기존 항목을 졸업생 그룹으로 옮기면 사진 경로와 `id`를 유지할 수 있습니다.
- 예시 데이터를 사용할 때는 `"sample": true`로 설정합니다. 예시 모드에서는 전체 명단 페이지가 사이트맵에서 빠지고 검색엔진에 색인 제외를 요청합니다. 주소로 접속한 사람은 내용을 볼 수 있습니다. 비공개 부원의 정보와 사진은 저장소에 넣지 않습니다.
- `npm run build`로 정보 누락, 사진 경로, 예시 명단 잔여 여부를 확인한 뒤 배포합니다.

## People 자료 추가

[src/content/people.json](src/content/people.json)에 지도교수, 활동별 참가 명단, 진로, 사진, 후기를 관리합니다. 명단은 해당 활동의 기록이며 재학이나 졸업 여부를 뜻하지 않습니다.

- `photos`는 사진 경로와 대체 텍스트를 담습니다. `image`는 `public/images/` 아래에서 확장자를 뺀 경로입니다.
- `reviews`에는 주소에 사용할 고유한 `id`와 사진 파일명(`portrait`)을 넣습니다. 공개용 이름(`author`), 소속(`affiliation`), 기수(`cohort`), 후기(`quote`)는 공개할 항목만 추가합니다. 인물 사진은 `public/images/people/`에 넣고 확장자를 포함한 파일명을 적습니다. 화면에서 세로 7:9 비율로 표시하며 `portraitScale`로 확대 배율을, `portraitOrigin`으로 확대 기준점(예시 `"50% 43%"`)을 조절할 수 있습니다.
- 후기는 배열 순서대로 데스크톱에서 두 명, 760px 이하에서 한 명씩 표시됩니다. 더 볼 후기가 있으면 일시정지 버튼이 화면에 보이는 동안 10초마다 한 명씩 넘어갑니다. 자동 재생과 좌우 이동은 후기 아래 버튼으로 조작합니다. `reviews`가 비어 있으면 후기 영역을 숨깁니다.
- `groups`의 `names`에는 참가자 이름을 표시할 순서대로 적습니다. 한 줄에 다섯 명씩 전원을 표시합니다. `link`에는 관련 기사 주소를 넣습니다.
- `destinations`의 `image`에는 `public/images/`를 기준으로 확장자까지 포함한 경로를 적습니다. 진로 사례에는 [현대자동차](https://www.hyundai.com/kr/ko/info/ci), [한양대학교](https://www.hanyang.ac.kr/ko/web/www/logo-application), [한국생산기술연구원](https://www.kitech.re.kr/introduce/ci)의 로고를 사용합니다. 공개 전 [한양대학교 UI 안내](https://www.hanyang.ac.kr/symbol-logo)의 디자인경영센터 협의 관련 문구를 확인하세요.
