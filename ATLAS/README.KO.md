# ATLAS 검출기 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/ATLAS/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | 한국어

[![ATLAS 검출기 3D 단면 모델](assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/)

CERN 대형 강입자 충돌기(LHC)의 ATLAS 검출기를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 장면의 1단위가 1 m입니다. 모든 형상은 공개된 치수를 바탕으로 코드가 직접 생성하므로 따로 내려받을 모델 파일이나 텍스처가 없습니다.

개인이 만든 독립 프로젝트이며 CERN이나 ATLAS 협력단과 제휴하거나 승인을 받은 것이 아닙니다. [LHC 전체 1:1 모델](../README.KO.md)의 한 페이지입니다.

사이트 화면은 영어로 표시됩니다.

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/ATLAS/) 내 컴퓨터에서 실행할 수 있습니다.

이 페이지는 JavaScript 모듈을 씁니다. `index.html`을 더블클릭해 열면 브라우저가 모듈을 차단합니다. `ATLAS` 옆의 `shared` 폴더에 있는 파일도 함께 쓰므로, 저장소 최상위 폴더(`LHC`)를 HTTP로 띄워야 합니다.

```sh
python -m http.server 8000
```

그다음 <http://localhost:8000/ATLAS/>를 엽니다. 정적 파일 서버나 정적 호스팅이면 무엇이든 되고, 빌드 과정은 없습니다.

WebGL 2를 지원하는 브라우저와 인터넷 연결이 필요합니다. Three.js 0.170.0을 jsDelivr CDN에서 불러오기 때문입니다.

## 조작

| 동작 | 결과 |
|---|---|
| 끌기 | 회전 |
| 휠 | 포인터 쪽으로 확대·축소 |
| 오른쪽 버튼으로 끌기 | 이동 |
| 부품이나 이름 클릭 | 제원과 불투명도 표시 |
| 모형 더블클릭 | 그 지점을 회전 중심으로 설정 |
| 목록의 이름 더블클릭 | 해당 부품으로 이동 |

오른쪽 패널에서 단면을 자를 수 있습니다.

- **쐐기**: 쐐기 모양으로 잘라 냅니다. 시작 방위각, 열림 각, 시작 z를 조절합니다.
- **옆면**: 빔 방향을 따라 세로로 자릅니다.
- **가로**: 빔에 수직으로 자릅니다.

같은 패널의 **시점과 설정 초기화**를 누르면 시점, 단면, 표시 여부, 불투명도, 화면 표시 옵션이 처음 상태로 돌아갑니다.

잘린 면은 속이 채워져 있어 아코디언 흡수판, 스트로, 드리프트 튜브 같은 내부 구조가 보입니다. 선택한 부품은 투명하게 만들거나, 자르지 않고 남기거나, 그것만 따로 볼 수 있습니다.

아래쪽 패널의 **패널 숨기기**나 **H** 키를 누르면 패널이 모두 숨고 모델만 보입니다. **패널 보기**나 **H**를 누르면 다시 나타납니다.

### 입자별 신호

오른쪽 패널 맨 위에서 **전자**, **광자**, **뮤온** 가운데 하나를 고릅니다. 경로를 볼 수 있는 단면으로 시점이 옮겨 가고, **다음**을 누르면 신호를 하나씩 설명합니다. **끝내기**를 누르면 카메라, 단면, 표시 여부, 불투명도가 시작하기 전으로 돌아갑니다. 경로는 단순하게 만든 자기장에서 한 번 계산해 모델의 부품과 맞춰 본 설명용 예시이며, 실제로 기록된 입자가 아닙니다. 다른 세 검출기 페이지에도 같은 기능이 있습니다.

### 걷기 모드

아래쪽 패널에서 **걷기**를 누르면 눈높이(1.65 m)로 공동 바닥이나 양쪽 6개 층 통로에 서서 볼 수 있습니다. 시점 버튼도 그대로 쓸 수 있습니다. 누르면 해당 단면이 적용되고, 그 단면을 실제 크기로 볼 수 있는 바닥이나 통로 위치로 이동합니다.

| 동작 | 결과 |
|---|---|
| W A S D 또는 방향키 | 걷기 |
| Shift | 빠르게 이동 |
| 마우스 움직이기 | 둘러보기 |
| 1~8 | 시점 전환 |
| 휠 또는 두 손가락 벌리기 | 확대·축소 |
| E / Q 또는 **위층** / **아래층** | 층 이동 |
| 클릭 | 가운데 점이 가리키는 부품 선택, 바닥이나 통로면 그 자리로 이동 |
| Esc | 커서를 풀어 패널 조작. 한 번 더 누르면 걷기 모드 끝내기 |

둘러보는 동안에는 1인칭 게임처럼 커서가 화면에 고정됩니다. 커서를 푼 뒤에는 화면을 클릭하면 이어집니다. 커서 고정을 허용하지 않는 브라우저에서는 화면 위에서 커서를 움직이는 대로 시점이 돌고, 가장자리에 두면 계속 돕니다.

벽, 받침, 난간, 뮤온 휠은 통과할 수 없습니다. 단면으로 잘려 나간 받침과 휠은 막지 않으므로 **옆면** 단면에서는 잘린 면 바로 앞까지 걸어갈 수 있습니다. 이 모드에서 통로는 잘리지 않습니다. 터치 화면에서는 끌어서 둘러보고 화살표 버튼으로 걷습니다.

통로 높이와 바닥 높이는 공식 수치가 아니라 모델에서 정한 값입니다.

## 모델에 포함된 부분

- **이너 디텍터:** 픽셀(IBL 포함), SCT, TRT
- **마그넷:** 중앙 솔레노이드, 배럴 토로이드, 엔드캡 토로이드
- **칼로리미터:** LAr 배럴, EMEC, HEC, FCal, 타일 배럴과 확장 배럴, 저온용기
- **뮤온 스펙트로미터:** 배럴·엔드캡 MDT, RPC, TGC, New Small Wheel
- **주변 구조:** 빔 파이프, 전방 차폐체, 받침, 작업 통로, 지하 공동

## 파일 구성

```text
ATLAS/
  index.html            제목, 링크 미리보기 정보, import map
  assets/og-image.jpg   링크 미리보기 이미지
  js/
    main.js             시작점
    config.js           시점, 단면, 이름표, 통로와 장애물 설정
    dims.js             여러 파일이 함께 쓰는 치수
    patterns.js         ATLAS 부품의 내부 구조를 그리는 GLSL 패턴
    detector/           검출기 그룹별 파일
shared/                 모든 검출기 페이지가 함께 쓰는 코드
  css/style.css         스타일
  js/
    app.js              시작 과정
    site.js             현재 검출기의 설정 보관
    page.js             패널과 조작 버튼의 마크업
    boot.js             시작 오류 메시지
    util.js             상수와 보조 함수
    solid.js            닫힌 입체 생성과 배치
    patterns.js         GLSL 보조 함수와 공통 패턴
    material.js         PBR 재질과 단면 채우기
    scene.js            렌더러, 카메라, 조작, 조명
    i18n.js             언어 전환, 글은 shared/locales/에 있음
    lessons/            입자별 신호: 자료 검사, 그리기, 패널
    evidence.js         수치의 근거
    words.js            용어 여덟 개의 풀이
    keys.js             단축키와 입력 구분
    systems.js          부품 목록
    state.js            단면, 표시 여부, 투명도
    camera.js           카메라 이동
    picking.js          포인터 입력
    walk.js             눈높이 걷기 모드
    ui.js               패널과 시점 버튼
    labels.js           이름표와 치수선
    people.js           크기 비교용 사람 모형
    postfx.js           주변 차폐와 톤 매핑
    render.js           셰이더 준비, 해상도 조절, 렌더링 루프
```

치수를 바꾸려면 `js/detector/`의 해당 파일을 고치면 됩니다. `js/patterns.js`의 타일, LAr, EMEC, HEC 패턴에도 실제 치수가 들어 있으니 함께 바꿔야 합니다. 이름표 위치, 시점, 걷기 모드의 장애물은 `js/config.js`에 있습니다.

## 정확도

치수는 대부분 아래에 적은 ATLAS 논문에서 가져왔습니다. 볼트, 리브, 케이블, 전자회로 상자 같은 작은 부품은 단순화했고 위치도 대략적입니다.

공식 자료끼리 값이 다른 항목이 있습니다.

| 항목 | 사용한 값 | 다른 공식 값 |
|---|---|---|
| 전체 길이 | 46 m (atlas.cern) | 44 m (2008년 논문, Run 3 논문) |
| 중앙 솔레노이드 길이 | 5.3 m (2008년·Run 3 논문 본문) | 5.8 m (2008년 논문 표 2.1) |
| 타일 배럴 길이 | 5.8 m (2008년 논문) | 5.6 m (atlas.cern) |
| 공동 길이 | 53 m (CERN Courier) | 50 m (2008년 논문) |

다음 값은 공식 자료에서 확인하지 못했습니다.

- LAr 배럴 저온용기의 지름과 길이
- FCal 안쪽 반지름
- New Small Wheel의 반지름과 정확한 z 범위
- 픽셀 가운데 디스크의 위치(580 mm)
- SCT 가운데 두 층의 반지름
- 픽셀 층별 스테이브 수, SCT 배럴·엔드캡 모듈 수(합계만 일치)
- JN 모노블록 지름, TAS 구멍 크기와 길이를 뺀 나머지 차폐체 치수

z = 10.28 m에 있는 작은 섹터의 추가 MDT 챔버는 모델에 없습니다.

## 출처

- ATLAS Collaboration, *The ATLAS Experiment at the CERN Large Hadron Collider*, JINST 3 (2008) S08003: [1장](https://jinst.sissa.it/LHC/ATLAS/ch01.pdf), [2장](https://jinst.sissa.it/LHC/ATLAS/ch02.pdf), [3장](https://jinst.sissa.it/LHC/ATLAS/ch03.pdf), [5장](https://jinst.sissa.it/LHC/ATLAS/ch05.pdf), [6장](https://jinst.sissa.it/LHC/ATLAS/ch06.pdf), [9장](https://jinst.sissa.it/LHC/ATLAS/ch09.pdf)
- ATLAS Collaboration, Run 3 검출기 논문, [arXiv:2305.16623](https://arxiv.org/abs/2305.16623)
- ATLAS Collaboration, 액체 아르곤 칼로리미터 준비 상태 논문, [arXiv:0912.2642](https://arxiv.org/abs/0912.2642)
- ATLAS Collaboration, 이너 디텍터 시운전 논문, [arXiv:1004.5293](https://arxiv.org/abs/1004.5293)
- [atlas.cern](https://atlas.cern/Discover/Detector) 검출기 소개 페이지
- CERN Courier, [Constructing ATLAS: a modern "ship in a bottle"](https://cerncourier.com/a/constructing-atlas-a-modern-ship-in-a-bottle/)

## 라이선스

[MIT](LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다.
