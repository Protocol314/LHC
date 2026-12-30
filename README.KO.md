# 대형 강입자 충돌기(LHC) 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | 한국어

[![네 검출기의 사진 위에 SPS와 PS까지 함께 그린 대형 강입자 충돌기 지도](assets/og-image.jpg)](https://protocol314.github.io/LHC/)

CERN 대형 강입자 충돌기(LHC)와 주요 검출기 네 개를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 모든 페이지에서 장면의 1단위가 1 m입니다. 모든 형상은 공개된 치수를 바탕으로 코드가 직접 생성하므로 따로 내려받을 모델 파일이나 텍스처가 없습니다.

개인이 만든 독립 프로젝트이며 CERN이나 각 실험 협력단과 제휴하거나 승인을 받은 것이 아닙니다.

사이트 화면은 영어로 표시됩니다.

## 페이지

메인 페이지에서는 둘레 26.7 km의 링 전체를 볼 수 있습니다. 확대하거나 직사각형 네 개 중 하나를 누르면 실제 크기와 위치에 놓인 간소화된 검출기가 나타나고, 거기서 상세 모델로 이동할 수 있습니다.

| | |
|---|---|
| [![ATLAS](ATLAS/assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/) | [![CMS](CMS/assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/) |
| [ATLAS](https://protocol314.github.io/LHC/ATLAS/) · [설명서](ATLAS/README.KO.md) | [CMS](https://protocol314.github.io/LHC/CMS/) · [설명서](CMS/README.KO.md) |
| [![ALICE](ALICE/assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/) | [![LHCb](LHCb/assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/) |
| [ALICE](https://protocol314.github.io/LHC/ALICE/) · [설명서](ALICE/README.KO.md) | [LHCb](https://protocol314.github.io/LHC/LHCb/) · [설명서](LHCb/README.KO.md) |

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/) 내 컴퓨터에서 실행할 수 있습니다. 이 사이트는 JavaScript 모듈을 쓰는데, 파일을 더블클릭해 열면 브라우저가 모듈을 차단합니다. 이 폴더를 HTTP로 띄워 주세요.

```sh
python -m http.server 8000
```

그다음 <http://localhost:8000/>을 엽니다. 정적 파일 서버나 정적 호스팅이면 무엇이든 되고, 빌드 과정은 없습니다.

WebGL 2를 지원하는 브라우저와 인터넷 연결이 필요합니다. Three.js 0.170.0을 jsDelivr CDN에서 불러오기 때문입니다.

### 인터넷 없이 쓰기

```sh
node tools/build-offline.mjs
```

다섯 페이지와 Three.js를 함께 담은 약 2.4 MB의 묶음이 `dist/offline/`에 만들어집니다. 만들 때 한 번만 인터넷이 필요하며, 받은 Three.js 파일은 페이지에 적힌 해시와 하나씩 대조합니다. 폴더를 교실 컴퓨터에 복사하고 `START.ko.txt`의 안내를 따르면 됩니다. 그 뒤로는 페이지가 외부에서 아무것도 불러오지 않습니다.

브라우저가 3D 모형을 보여 줄 수 없으면 이유를 알리고 [글로 된 설명](https://protocol314.github.io/LHC/text/ko.html)으로 연결합니다.

## 메인 링 페이지

- **세 가지 시작 방법:** **양성자 따라가기**는 Linac4에서 나온 양성자를 따라 화면을 옮기고, **시설 자유 탐색**은 원하는 곳을 직접 둘러보게 합니다. **검출기 단면 보기**에는 네 실험이 나옵니다. 언제든 끌거나 스크롤해 둘러볼 수 있고, 그동안 시뮬레이션의 진행 위치는 바뀌지 않습니다. **다시 빔 따라가기**를 누르면 빔으로 돌아갑니다.
- **6단계 안내 수업:** 링의 모양에서 충돌까지 단계마다 질문이 하나씩 있습니다. **다음**을 눌러야만 넘어갑니다.
- **수치의 근거:** 값 옆의 작은 표시를 누르면 공개 자료인지, 계산값인지, 추정인지, 설명용 그림인지와 출처가 나옵니다.
- **입자별 신호:** 검출기 페이지의 **입자별 신호**에서 전자, 광자, 뮤온을 고르면 어느 장치에 어떤 신호가 남는지 차례로 볼 수 있습니다. 경로는 측정 자료가 아닌 설명용 예시입니다.
- **실제 공개 사건:** [CMS 페이지](https://protocol314.github.io/LHC/CMS/)에서 2010년에 기록된 충돌 12개를 볼 수 있습니다. CERN Open Data의 자료이며, 사건마다 두 뮤온을 비교하고 질량을 계산해 볼 수 있습니다.
- **실제 모양:** 링은 완전한 원이 아닙니다. 공개된 자석 배열대로 자석을 하나씩 이어, 원호 8개와 528 m 직선 구간 8개로 만들었습니다. 오른쪽 패널의 **완전한 원과 비교**을 켜면 원과 비교할 수 있습니다.
- **입사 가속기:** Linac4, 부스터, PS, SPS가 실제 위치와 높이에 있습니다. LHC로 내려가는 TI 2와 TI 8을 포함해 양성자를 나르는 이송선도 이어져 있습니다. 왼쪽 목록에서 가속기를 고르면 그 터널 안으로 들어가 자석과 가속 공동을 바로 옆에서 봅니다. TT10, TI 2, TI 8에는 저마다 터널이 있습니다. 지도에서 이름을 누르거나 **입사 가속기**에서 고르면, 가속기에서 갈라져 나오는 곳, 자석이 빔을 이끄는 가운데 구간, 다음 가속기로 들어가는 곳을 차례로 볼 수 있습니다.
- **가속기 운전 한 주기:** 입사, 가속, 충돌, 빔 덤프, 감속까지 양성자를 따라가며 에너지, 속력, 쌍극자 자기장의 변화를 봅니다. 점은 번치가 들어갈 수 있는 자리 3,564곳 가운데 어디가 찼는지 보여 줍니다. 가속 공동은 양성자의 에너지를 높이고, 쌍극자 자석은 길을 휘게 하며, 사극자 자석은 빔을 모아 줍니다. 단계를 누르면 그 단계로 바로 이동합니다.
- **Linac4에서 LHC까지:** 아래쪽에서 **입사 과정**을 고르면 한 번에 쏜 양성자를 따라 화면이 가속기 사이를 옮겨 갑니다. 부스터에서 나온 번치 3개가 PS에서 36개로 나뉘고, 이런 묶음 네 개가 SPS에 모여 번치 144개가 LHC로 내려갑니다. 빔 1 다음에는 빔 2 차례입니다. 첫 구간을 달리는 것은 수소 음이온(H⁻)이며, 부스터로 들어가면서 전자를 잃고 양성자가 됩니다. 화면을 끌거나 확대하면 자유롭게 둘러볼 수 있습니다.
- **자석의 속:** PS나 SPS를 열고 **속 들여다보기**를 누르면 PS 자석과 SPS의 쌍극자, 사극자, 가속 공동을 자른 모습이 나옵니다. 모두 같은 거리에서 1 m 눈금과 함께 보므로 크기를 비교할 수 있고, 각 장치가 빔에 하는 일은 화살표로 표시합니다. **번치**는 PS에서 번치가 나뉘는 순간과 SPS에 새 묶음이 들어오는 순간에 화면을 멈춥니다. 빔 1과 빔 2 중에서 고를 수 있습니다.
- **제어실 화면 같은 구성:** 실제로 공개되는 [LHC 상태 화면](https://op-webtools.web.cern.ch/vistar/?usr=LHC1)의 배치를 따랐습니다. 위쪽에 빔 모드가, 아래쪽에 에너지와 번치 수 그래프, 설명, 두 빔의 상태표가 있습니다. 값은 모두 시뮬레이션입니다.
- **눈높이로 보는 터널:** **터널**을 누르면 자석 옆에 서게 됩니다. 이극·사극 자석과 그 사이의 벨로스, 밸브와 연결관이 달린 헬륨 공급관, 케이블 선반, 배관, 조명, 콘크리트 벽을 볼 수 있습니다. 모든 장비는 공개된 터널 단면도의 위치에 놓였고 링 전체에 이어집니다. 축소하면 터널을 잘라 낸 모습이 보입니다.
- **직선 구간의 장비:** 왼쪽 목록에서 지점을 고르면 그곳의 장비 옆으로 갑니다. Point 2와 8에는 입사 자석, Point 3과 7에는 콜리메이터, Point 4에는 가속 공동, Point 6에는 빔을 빼내는 자석과 덤프 블록이 있습니다. 두 빔 파이프의 간격도 실제처럼 벌어지고 좁아집니다.
- **땅 위와 땅속:** 지점 설명에서 **수직갱과 건물**를 누르면 그 주변 시설이 보입니다. 승강기가 있는 수직갱, 지하 공동, 터널 옆 갱도, 그리고 빔보다 43~135 m 위에 있는 지상 건물입니다.
- **납 이온과 다른 실험:** 위쪽의 **입사 가속기**를 눌러 나오는 설명에서 납 이온이 출발하는 Linac3와 LEIR, 그리고 같은 가속기를 쓰는 다른 실험으로 갈 수 있습니다. North Area, AWAKE, HiRadMat, East Area, n_TOF, ISOLDE, 반양성자 링이 나옵니다. 지도에는 시설마다 회색 직사각형이 있습니다. 직사각형을 누르거나 휠로 확대하면 터널, 전자석, 건물 안을 가까이에서 볼 수 있습니다.
- **작은 실험 두 곳:** ATLAS 설명에서는 충돌점 양쪽으로 140 m 떨어진 LHCf로, 다른 실험의 지도에서는 AWAKE로 갈 수 있습니다. 두 곳 모두 그림과 질문으로 된 짧은 수업이 있습니다. 표식은 지도 위의 위치만 나타냅니다. 검출기의 크기를 뜻하지 않으며, 높이는 가정한 값입니다.
- **지표면:** 지표면과 그 위의 건물을 보이거나 숨깁니다. 지표면은 비쳐 보이며 10 m마다 등고선이 있습니다. 수직갱과 건물을 보는 시점에서는 처음부터 켜져 있습니다.
- **깊이 단면:** 모델 아래쪽에 지표면과 시설의 높이를 보여 주는 단면도를 엽니다. LHC 한 바퀴를 펼친 그림과, LHC 앞의 가속기와 시설을 나란히 놓은 그림이 있습니다. 이름마다 깊이가 적혀 있고, 누르면 그곳으로 갑니다. 지점의 깊이는 수직갱에서 계산했고 나머지는 추정치입니다.
- **모든 배율:** 링 전체에서 볼트 하나까지 이어서 확대할 수 있습니다.
- **간소화 보기:** 링크와 빔 상태표를 접어 링이 보이는 자리를 넓힙니다.

직사각형의 길이는 실제 직선 구간 528 m와 같지만 폭은 실제 비율이 아닙니다. 수십 m짜리 검출기는 27 km 링 옆에서 보이지 않기 때문입니다.

| 동작 | 결과 |
|---|---|
| 끌기 | 회전 |
| 휠 또는 두 손가락 벌리기 | 포인터 쪽으로 확대·축소 |
| 오른쪽 버튼으로 끌기 | 이동 |
| 직사각형이나 이름 클릭 | 그곳으로 이동하고 정보 표시 |
| 스페이스 | 재생·일시 정지 |
| Esc | 열린 패널이나 카드 닫기 |
| H | 패널 숨기기·보이기 |

## 검출기 페이지

네 페이지의 조작법은 같습니다. 부품을 누르면 제원이 나오고, 세 가지 방식으로 단면을 자를 수 있습니다. **걷기**를 누르면 공동 바닥과 통로를 걸으며 눈높이에서 볼 수 있습니다. 전체 조작법은 [ATLAS 설명서](ATLAS/README.KO.md#조작)에 있습니다.

## 휴대폰과 태블릿

폭이 1,000 px 이하인 화면에서는 패널이 한 번에 하나씩 아래에서 올라와 화면의 절반을 덮습니다. **더 보기**를 누르면 끝까지 펼쳐집니다. 패널을 닫아도 빔의 위치와 에너지, 번치 수는 계속 보입니다. 휴대폰에서 검출기 페이지는 고른 부품의 이름표만 표시합니다.

## 장면 공유

**이 장면 공유**를 누르면 같은 장면을 멈춘 상태로 여는 주소가 복사됩니다. 메인 페이지에서는 시점, 단계, 빔, 진행 시점이 담기고, 검출기 페이지에서는 고른 부품, 단면, 보이는 부품, 불투명도가 담깁니다. 손으로 돌린 시점이나 걸어간 위치는 담기지 않습니다. 읽을 수 없는 주소를 열면 안내와 함께 처음 화면이 나옵니다.

## 언어

모든 페이지를 영어와 한국어로 볼 수 있습니다. 위쪽의 **EN**과 **KO**로 바꾸며, 시점과 단면, 시뮬레이션은 그대로 유지됩니다. 고른 언어는 브라우저에 저장됩니다. 주소에 `?lang=ko`나 `?lang=en`을 붙이면 그 언어로 열립니다. 이 설명서의 버튼 이름은 한국어 화면을 기준으로 적었습니다.

## 파일 구성

```text
index.html, js/, css/   메인 링 페이지
  js/ring.js            자석 배열로 계산한 링 모양
  js/injectors.js       Linac4, 부스터, PS, SPS와 이송선
  js/survey.js          입사 가속기의 자석과 가속 공동 위치
  js/chain.js           입사 가속기의 터널, 자석, 가속 공동
  js/injectors/         자석과 가속 공동의 단면, 멈출 순간
  js/transfers/         TT10, TI 2, TI 8의 경로, 터널, 자석과 링에 이어지는 자리
  js/experiments/       LHCf와 AWAKE의 장면 목록, 지도 표식, 수업
  js/tunnel.js          터널, 자석, 헬륨 공급관, 케이블, 조명
  js/layout.js          직선 구간의 장비 위치
  js/straights.js       가속 공동, 콜리메이터, 입사 장치, 빔 덤프 등 직선 구간의 장비
  js/surface.js         터널 재질: 콘크리트, 도장, 강철, 조명 빛
  js/machine.js         사람, 멀리서 터널을 대신하는 선
  js/sites.js           수직갱, 공동, 건물의 치수와 위치
  js/works.js           수직갱, 공동, 갱도, 건물
  js/terrain.js         지표면 높이와 시설별 깊이
  js/ground.js          비쳐 보이는 지표면
  js/section.js         깊이 단면
  js/ions.js            Linac3, LEIR와 그 사이의 이송선
  js/areas.js           지도에 나오는 다른 실험의 빔 라인과 건물
  js/areas/             가까이에서 본 터널, 전자석, 건물과 그 시점
  js/relay.js           입사 가속기를 차례로 지나는 양성자
  js/beams.js           빔과 운전 단계
  js/physics/           에너지, 속력, 자기장, 거리, 번치 자리 계산(화면과 분리된 함수)
  js/previews.js        간소화된 검출기
  js/guide.js           안내 수업 6단계
  js/table.js           시뮬레이션 다섯 단계의 표
  js/text.js            장소 목록과 출처가 붙는 수치
ATLAS/ CMS/ ALICE/ LHCb/
  js/config.js          시점, 단면, 이름표, 통로와 장애물 설정
  js/dims.js            여러 파일이 함께 쓰는 치수
  js/patterns.js        내부 구조를 그리는 GLSL 패턴
  js/detector/          검출기 그룹별 파일
CMS/data/               실제 사건 12개와 출처 기록
shared/                 모든 페이지가 함께 쓰는 코드와 스타일
  locales/              영어와 한국어 글 전체
  js/i18n.js            언어 전환
  js/evidence.js        수치의 근거
  js/scene-link.js      장면을 담은 주소와 그 검사
  js/quality.js         컴퓨터 속도에 맞춘 해상도
  js/sheet.js           휴대폰과 태블릿의 패널
text/                   글로 된 설명(tools/build-text.mjs로 생성)
tools/                  오프라인 묶음, 글 설명, CMS 사건 자료를 만드는 스크립트
tests/                  계산, 화면의 번치, 글, 안내 수업, 장면 주소, 오프라인 묶음을 확인하는 시험
docs/geometry/          치수의 출처와 추정한 값의 목록
docs/qa/                무엇을 어떻게 확인했고 무엇을 확인하지 못했는지 적은 기록
```

메인 링 페이지도 `shared/css/style.css`와 `shared/js/`의 보조 함수 몇 개를 씁니다. `shared/`의 파일별 설명은 [ATLAS 설명서](ATLAS/README.KO.md#파일-구성)에 있습니다.

## 정확도

링 모양은 LHC 설계 논문의 자석 배열을 따릅니다. 실제 링은 1.4% 기울어 있지만 모델에서는 수평입니다. 네 실험의 위치는 실제와 45 m 안에서 일치합니다. 입사 가속기는 CERN이 공개한 빔 광학·측량 자료의 공통 좌표계를 따릅니다. TI 2와 TI 8의 끝은 모델의 링과 3 m 안에서 만나며, 이 차이는 각 선의 마지막 900 m에 나누어 맞췄습니다. PS 측량 파일은 부스터와 SPS로 이어지는 선에 맞도록 90° 돌려 썼습니다. Linac4와 부스터 사이의 굽은 구간은 근사입니다. 높이는 LHC 평면에서 잽니다.

SPS, PS, 부스터의 자석, 가속 공동, 킥커, 셉텀은 CERN의 배열 파일에 나온 위치에 있고, Linac4는 설계 보고서를 따릅니다. SPS 터널과 Linac4 터널의 단면은 공개된 치수입니다. PS는 빔 높이만 공개되어 있어 터널 크기를 그림에서 어림했고, 부스터 터널도 추정한 크기입니다. 장비 모양은 사진과 도면을 단순화했으며 색은 실제와 조금 다를 수 있습니다. 작은 계측기는 넣지 않았습니다. 단면으로 보여 주는 자석의 속은 일부가 추정이며, 어떤 값이 추정인지는 [치수 목록](docs/geometry/ps-sps.md)에 적었습니다.

TT10, TI 2, TI 8도 같은 측량 파일과 배열 파일의 자석을 하나씩 따라갑니다. 링에 닿기 전 12~120 m 구간에서는 링의 빔 파이프에 이어지도록 최대 25 cm까지 옮겼습니다. TI 2와 TI 8 터널의 폭 3 m는 공개된 값입니다. TT10 터널의 폭, 여섯 접속부의 넓은 공간, 자석의 모양과 색은 추정입니다. 링 바로 옆의 좁은 구간에서는 작은 자석과 계측기 일부를 뺐습니다. CERN이 TT2라고 부르는 첫 구간도 이 모델에서는 TT10에 넣었습니다. 자세한 내용은 [이송선 자료](docs/geometry/transfers.md)에 있습니다.

입사 과정은 최근 몇 년간 쓴 표준 빔을 따릅니다. 부스터가 한 번에 번치 3개를 보내고, PS가 이를 36개로 나누며, SPS는 2025년처럼 네 묶음을 모읍니다. 번치와 묶음 사이의 거리는 실제와 같고, 에너지, 속력, 초당 회전수, 쌍극자 자기장은 서로 맞게 계산한 값입니다. 도는 바퀴 수는 실제보다 훨씬 적고, 화면에서의 빠르기는 단계마다 다릅니다. 한 단계 안에서 에너지가 오르는 모양은 단순화했습니다. 자석 바로 옆에서는 빔이 걷는 속도로 계속 지나가는 모습으로 그리며, 이때 보이는 점의 수는 번치 수가 아닙니다.

입사 가속기의 에너지는 운동에너지 T로, LHC의 에너지는 총에너지 E = T + 0.938 GeV로 나타냅니다. CERN에서 쓰는 방식이며 패널에는 두 값이 함께 나옵니다. 초당 회전수와 쌍극자 자기장은 링에만 있는 값이라 이송선에서는 표시하지 않습니다.

LHC 충전 과정은 수업용으로 만든 예시입니다. 빔마다 번치 144개 묶음 17개와 12개 묶음 하나를 넣어 2025년과 같은 2,460개를 채웁니다. 실제 LHC는 다른 배열로 20번에 나누어 넣었습니다. 에너지는 Run 3의 빔당 6.8 TeV, 충돌 13.6 TeV를 따르며 설계값은 빔당 7 TeV입니다. 그래프의 가로 폭은 시간이 아니라 단계별 진행률입니다.

LHC 터널은 설계 논문의 단면도에서 몇 cm 오차로 읽은 치수를 따릅니다. 색, 케이블, 볼트, 조명과 받침의 간격은 대표적인 모습으로 만들었습니다. 직선 구간의 주요 자석, 가속 공동, 콜리메이터, 킥커, 셉텀은 Run 3 배열 파일의 위치를 따릅니다. 양 끝의 자석은 모델의 원호에 맞춰 4.8 m 안쪽으로 옮겼습니다. 모양은 공개된 도면과 치수가 있으면 그것을 따랐고, 나머지는 대표적인 모습으로 만들었습니다. 상온 편향 자석의 녹색 같은 색도 모델에서 정한 것입니다. 빔 계측기와 작은 보정 자석, Point 4의 클라이스트론은 넣지 않았습니다. 덤프 선은 아래 자석에 닿지 않도록 계산값보다 10 cm 높였습니다. 빔은 화면에 표시된 배율만큼 실제보다 느리게 움직입니다.

수직갱, 공동, 지상 건물의 폭, 깊이, 높이는 LHC 설계 보고서의 표를 따릅니다. 위치는 보고서의 배치도에서 몇 m 오차로 읽었고, Point 1은 CERN 부지 지도에서 읽었습니다. 건물 아래에 있어야 하는 수직갱이 모두 그 건물 아래에 놓이는지 확인했습니다. 지표면의 높이는 수직갱 깊이로 계산했습니다. Point 3에서 본 수직갱과 LHC를 잇는 터널은 수평이라고 가정했습니다. 지표면은 평평하게 그렸고, 보고서 이후에 지은 건물은 없습니다. 공동 안이 보이도록 보는 쪽의 벽은 그리지 않으며, 자석이나 검출기 바로 옆에서는 공동의 벽을 모두 숨깁니다. 둥근 천장, 창문, 문, 승강기 탑은 대표적인 모습입니다.

LEIR와 Linac3 이송선의 자석은 CERN 측량 파일의 위치에 있고, Linac3는 배치도를 따릅니다. 장비의 모양과 색, LEIR 자석이 열린 방향, 차폐 블록, 전원 장치는 대표적인 모습입니다. 다른 실험으로 가는 빔 라인도 측량 파일을 따릅니다. 실험 건물의 윤곽은 부지 지도에서 읽었고 높이는 어림했으며, 건물 안의 장비는 대부분 예시입니다. 측량 자료와 가정한 값은 [docs/geometry/areas.md](docs/geometry/areas.md)에 나누어 적었습니다. North Area의 두 건물은 뮤온 빔 라인의 끝에 맞춰 놓았습니다.

검출기별 출처와 단순화한 부분은 각 설명서에 적었습니다.

## 출처

- L. Evans, P. Bryant (편), *LHC Machine*, JINST 3 (2008) S08001. 터널 단면도는 [7장](https://jinst.sissa.it/LHC/LHCmachine/ch07.pdf)
- [LHC 배열 파일](https://acc-models.web.cern.ch/acc-models/lhc/), CERN Optics Repository, YETS 2021-2022 버전: 직선 구간의 장비 위치와 빔 간격
- LHC Machine [3장](https://jinst.sissa.it/LHC/LHCmachine/ch03.pdf), [4장](https://jinst.sissa.it/LHC/LHCmachine/ch04.pdf), [10장](https://jinst.sissa.it/LHC/LHCmachine/ch10.pdf), [11장](https://jinst.sissa.it/LHC/LHCmachine/ch11.pdf): 상온 자석, 가속 공동, 빔 덤프, 입사 장치
- [LHC Collimation Project: collimator list](https://lhc-collimation-project.web.cern.ch/collimator_list.php): 콜리메이터 각도
- J. Maestre 외, [Design and behaviour of the Large Hadron Collider external beam dumps](https://arxiv.org/abs/2110.08783), 2021
- K. Artoos 외, [Transport and installation of cryo-magnets in CERN's Large Hadron Collider tunnel](https://accelconf.web.cern.ch/e04/PAPERS/WEPLT022.PDF), EPAC 2004
- J. C. Brunet 외, [Mechanical design and layout of the LHC standard half-cell](https://epaper.kek.jp/pac97/papers/pdf/3P013.PDF), PAC 1997
- [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/): PS, 부스터, LEIR, TI 2, TI 8, Linac4와 실험용 빔 라인의 측량 자료와 SPS, TT2, TT10의 자석 배열
- M. Vretenar 엮음, [Linac4 design report](https://e-publishing.cern.ch/index.php/CYRM/issue/download/121/96), CERN: Linac4의 배치, 가속 공동, 터널 단면
- M. J. Mueller, G. R. Stevenson, [Shielding design of an underground experimental area at Point 5 of the SPS](https://core.ac.uk/download/85211769.pdf): SPS 터널 치수
- [자석 강의 자료](https://indico.cern.ch/event/1230947/contributions/5179774/attachments/2573874/4438082/JAI_course_Jan_2023_handouts.pdf), 2023, [2019](https://indico.cern.ch/event/774280/contributions/3217276/attachments/1775524/2886650/JAI_course_Jan_2019_handouts.pdf): SPS 자석
- P. Kramer, C. Vollinger, [Studies for the SPS travelling wave cavities upgrade](https://e-publishing.cern.ch/index.php/CYRCP/article/download/726/547), 2018: SPS 가속 공동의 내부
- [PS 주자석 모델](https://indico.cern.ch/event/176553/contributions/1438524/attachments/229243/320745/MJUCHNO_PS_magnet_model.pdf), [PS 터널 단면](https://accelconf.web.cern.ch/IPAC2013/papers/wepea057.pdf)
- [부스터 자석](https://indico.cern.ch/event/458040/contributions/1970953/attachments/1182098/1711855/BHZ_MAIN_INJ_EXT_and_Trims_LIU.pdf), LIU 프로젝트
- [CERN: Exploring potential performance increases](https://home.cern/accelerator-report-exploring-potential-performance-increases), 2024: PS에서 번치를 나누는 방식
- [LHC Programme Coordination: ramp-up in 2025](https://lpc.web.cern.ch/Run3/RampUpConditions_2025.html): 빔마다 번치 2,460개, 4 × 36개 묶음
- [CERN: Accelerators](https://home.cern/science/accelerators): 입사 가속기의 에너지, 길이, 가동 연도
- CERN: [LHCf](https://home.cern/science/experiments/lhcf), [LHCf continues to investigate cosmic rays](https://home.cern/lhcf-continues-investigate-cosmic-rays), [AWAKE](https://home.cern/science/accelerators/awake/)
- LHC 설계 보고서 2권, [The site, buildings and underground structures](https://etpwww.etp.kit.edu/~rabbertz/Office/Physics_Talks/QNP06_200606/Publications/LHC_TDR_Vol_2_Chapter_2.pdf): 수직갱, 공동, 갱도, 건물, TI 2와 TI 8 터널의 폭
- W. Riegler, [LEP와 LHC의 공동과 수직갱 치수](https://indico.cern.ch/event/1196927/contributions/5031783/attachments/2507604/4309124/LHC%20LEP%20Dimensions%20%28Caverns,%20Shafts%29.pdf), 2022
- [CERN 부지 지도](https://indico.cern.ch/event/687144/attachments/1656434/2651770/CERN_site_maps_merged.pdf), 2017: Point 1의 건물과 실험 건물의 윤곽
- [LEIR in short](https://indico.cern.ch/event/685495/contributions/2811216/attachments/1568356/2718070/LEIR_in_short.pdf), [The Low Energy Ion Ring](https://home.cern/science/accelerators/low-energy-ion-ring), CERN: 납 이온의 에너지
- [CERN: Giant magnet goes underground](https://home.cern/giant-magnet-goes-underground-at-cern/), 2007: CMS에서 가장 무거운 조각의 무게
- 검출기별 설명서에 적은 논문과 설계 자료

## 라이선스

[MIT](LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다. `CMS/data/`의 사건은 CC0 1.0입니다. GitHub 로고는 GitHub의 자산으로 이 라이선스에 포함되지 않으며, 저장소로 연결하는 데만 사용했습니다.
