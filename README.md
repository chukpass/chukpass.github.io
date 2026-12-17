# ChukPass 자료실

축합격(ChukPass) 유튜브 채널의 데이터 자격증 학습 자료를 모은 무료 자료실입니다. 사이트: https://chukpass.github.io/

## 화면 구성

자료실에서 빅데이터분석기사 필기 요약노트를 다운로드하거나 바로 볼 수 있습니다. 정보처리기사 필기 요약 카드도 볼 수 있습니다. 최근 영상과 재생목록, 빅데이터분석기사 · ADsP · SQLD · 정보처리기사 시험 일정과 채널 소개도 제공합니다.

## 자료 추가

PDF는 `public/files`, 표지는 `public/img`에 넣고 `public/data/materials.json`에 자료 정보와 경로를 추가합니다. 데이터 검사로 파일과 형식을 확인하세요.

## 영상 자동 갱신

배포할 때 채널 RSS에서 최근 영상을 가져오며 매일 한국 시간 06:00에도 자동 실행합니다. 실패하면 기존 목록을 사용합니다. `npm run update:videos`로 수동 갱신할 수 있습니다.

## 시험 일정 갱신

공식 데이터자격검정과 큐넷 공고를 확인하고 `public/data/schedule.json`의 회차별 날짜, 출처와 확인 날짜를 갱신한 뒤 데이터 검사를 실행하세요.

## 로컬 실행과 검사

Node.js 버전은 `.nvmrc`를 따릅니다.

```sh
npm ci
npm run dev
npm run validate:data
npm test
npm run build
```

## 자료 이용 안내

자료는 기출과 2027 출제기준을 바탕으로 ChukPass가 직접 정리했습니다. 실제 시험과 표현이 다를 수 있습니다. 출처(ChukPass)를 밝히면 개인 학습 · 스터디 공유는 자유롭게, 재판매 · 무단 수정 배포는 금지합니다.
