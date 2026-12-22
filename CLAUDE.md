# 광주 센테니얼 아이파크 오피스텔 · 배너형 관심등록 사이트 (여러 PC 공용)

휴대용 SSD의 `클로드코드\site_Ipark_B` 폴더. PC마다 드라이브 문자가 다를 수 있으니 이 폴더 기준 상대경로로 쓴다.
답변은 무조건 한국어로. 의견이 필요한 결정은 물어보면서 진행.

## 이어서 시작
사용자가 "이어서"라고 하면 아래 '진행 상황'의 다음 할 일을 AskUserQuestion 선택지로 보여주고 고른 일부터 한다.

## 진행 상황
- 2026-12-22 시안1 완성: `index.html` + `style.css` + `main.js` + `images/`. 미리보기는 `index.html` 을 브라우저로 열면 됨.
- 상의용 한 장 이미지: `시안/시안1_PC_상세페이지.jpg` · `시안1_모바일_상세페이지.jpg` (GitHub 제외). 다시 만들 때는 `index.html?capture` 를 Edge headless 로 전체 캡처.
- 다음 할 일: 시안1 피드백 반영 → GitHub 저장소 만들고 올리기 → GitHub Pages 켜서 주소 받기.
- 사용자 답을 기다리는 것: GitHub 계정 · 저장소 이름, 광고 주체 표기(지금 푸터에 제니스원부동산 정보), 혜택 문구("8년 전 분양가 그대로", "30세대 한정 동호지정")를 써도 되는지.

## 정해진 것
- 관심등록: 직접 받지 않고 네이버폼으로 링크 → https://form.naver.com/response/5waGIulhr3C (모든 `data-reg` 버튼)
- 대표번호 표기 `1844.1704`, 전화 링크 `tel:18441704`
- 디자인: 폴더의 `DESIGN-airbnb.md` (흰 바탕, 강조색 #ff385c 하나, 모서리 둥글게, 여백 넉넉히). 글꼴 Pretendard(CDN).
- 구성: 상단 바 → 메인 배너(PC/모바일 다른 이미지) + 등록·전화 버튼 → 혜택 3개 → 등록 띠 → 69·79 타입 → 단지 갤러리(가로 넘김) → 입지 → FAQ → 마지막 등록 → 푸터. 모바일은 하단 고정 바(전화/등록), 첫 방문 팝업(오늘 하루 보지 않기).

## 이미지
- `소스/` 원본은 고치지 않는다. 사이트에는 줄인 사본을 `images/` 에 둔다.
- 일부는 기존 사이트 https://hwajeong-ipark.onegongin.workers.dev/assets/hwip/ 에서 내려받아 복사(조감도 hero1, hero_sunset, 조경 garden/00x, 입지 board/loc_*, 3D 평면 plans/3d_69·79).
- `소스/` 는 `.gitignore` 로 GitHub 에 올리지 않는다(공개 저장소라 원본 카톡 이미지 노출 방지).

## 올리기 (GitHub Pages)
- 이 PC에는 git · GitHub Desktop 있음, `gh` 없음.
- 다른 PC에서 이어서: SSD 를 꽂고 이 폴더를 열거나, GitHub 에서 저장소를 clone. 작업 후 commit · push.
