# 대형 강입자 충돌기(LHC) 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/?lang=ko)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | 한국어

[![네 검출기의 사진 위에 SPS와 PS까지 함께 그린 대형 강입자 충돌기 지도](assets/og-image.jpg)](https://protocol314.github.io/LHC/?lang=ko)

CERN 대형 강입자 충돌기(LHC)와 주요 검출기 네 개를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 모든 페이지에서 장면의 1단위가 1 m입니다. 모든 형상은 공개된 치수를 바탕으로 코드가 직접 생성하므로 따로 내려받을 모델 파일이나 텍스처가 없습니다.

개인이 만든 독립 프로젝트이며 CERN이나 각 실험 협력단과 제휴하거나 승인을 받은 것이 아닙니다.

사이트는 영어와 한국어를 지원합니다. 처음에는 영어로 열리며, 위쪽의 **EN**과 **KO**로 언어를 바꿀 수 있습니다. 이 설명서의 링크는 한국어 화면으로 열립니다.

## 소개 영상

[![1분 소개 영상 재생: 동굴 안에 놓인 ATLAS 검출기의 절개 모습](docs/video/lhc-intro.jpg)](https://protocol314.github.io/LHC/docs/video/lhc-intro.mp4)

입사기와 링, 드론으로 찾아가는 네 검출기, 충돌과 빔 덤프까지 1분에 담았습니다. 그림을 누르면 소리와 함께 재생됩니다. 모델에는 소리가 없어서 음악과 효과음은 영상용으로 따로 만들었습니다.

## 페이지

| | |
|---|---|
| [![ATLAS](ATLAS/assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/?lang=ko) | [![CMS](CMS/assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/?lang=ko) |
| [ATLAS](https://protocol314.github.io/LHC/ATLAS/?lang=ko) · [설명서](ATLAS/README.KO.md) | [CMS](https://protocol314.github.io/LHC/CMS/?lang=ko) · [설명서](CMS/README.KO.md) |
| [![ALICE](ALICE/assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/?lang=ko) | [![LHCb](LHCb/assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/?lang=ko) |
| [ALICE](https://protocol314.github.io/LHC/ALICE/?lang=ko) · [설명서](ALICE/README.KO.md) | [LHCb](https://protocol314.github.io/LHC/LHCb/?lang=ko) · [설명서](LHCb/README.KO.md) |

## 메인 링 페이지

[![패널이 있는 메인 링 페이지](docs/images/ring-ko.jpg)](https://protocol314.github.io/LHC/?lang=ko)

첫 화면에는 둘레 26.7 km의 링 전체와 양성자가 도는 모습이 나옵니다. 화면은 실제 [LHC 상태 화면](https://op-webtools.web.cern.ch/vistar/?usr=LHC1)의 배치를 따랐습니다. 이름이나 직사각형을 누르거나 확대하면 링 전체에서 볼트 하나까지 볼 수 있습니다.

| | |
|---|---|
| ![파란 쌍극자 자석이 있는 LHC 터널](docs/images/tunnel.jpg) | ![속이 보이도록 자른 SPS 가속 공동](docs/images/sps-cavity.jpg) |
| **LHC 터널.** 링 전체에 이어지는 자석, 헬륨 배관, 케이블 | **자석의 속.** PS와 SPS 장치를 자른 모습, 빔에 하는 일은 화살표로 표시 |
| ![Point 4의 가속 공동](docs/images/cavities.jpg) | ![Point 1의 수직갱, 공동, 건물](docs/images/shafts.jpg) |
| **직선 구간.** 가속 공동, 콜리메이터, 입사 장치, 빔 덤프 | **수직갱과 건물.** 지하 공동, 승강기, 지상 건물 |
| ![반양성자 링 AD와 ELENA](docs/images/antiprotons.jpg) | ![PS와 주변의 부스터, LEIR, 실험 건물](docs/images/ps-area.jpg) |
| **다른 실험.** 반양성자, ISOLDE, n_TOF, AWAKE 등 | **입사 가속기.** 실제 위치에 놓인 Linac4, 부스터, PS, SPS |

- **양성자 따라가기**: Linac4에서 LHC까지 빔을 따라가며 에너지, 속력, 자기장을 봅니다.
- **6단계 안내 수업**: 단계마다 질문 하나와 함께 링을 설명합니다.
- **지표면**과 **깊이 단면**: 각 가속기가 얼마나 깊은 곳에 있는지 보여 줍니다.
- 수치 옆의 표시는 공개 자료인지, 계산값인지, 추정인지 알려 줍니다.

| 동작 | 결과 |
|---|---|
| 끌기, 오른쪽 버튼으로 끌기 | 회전, 이동 |
| 휠 또는 두 손가락 벌리기 | 포인터 쪽으로 확대·축소 |
| 스페이스 | 재생·일시 정지 |
| Esc | 열린 패널이나 카드 닫기 |
| H | 패널 숨기기·보이기 |

## 검출기 페이지

부품을 누르면 제원이 나오고, 세 가지 방식으로 단면을 자를 수 있습니다. **걷기**를 누르면 눈높이에서 볼 수 있습니다. **입자별 신호**에서는 전자, 광자, 뮤온이 어떻게 검출되는지 보여 주고, [CMS 페이지](https://protocol314.github.io/LHC/CMS/?lang=ko)에서는 CERN Open Data의 실제 충돌 12개를 볼 수 있습니다. 전체 조작법은 [ATLAS 설명서](ATLAS/README.KO.md#조작)에 있습니다.

모든 페이지에서 **이 장면 공유**를 누르면 같은 장면을 여는 주소가 복사됩니다. 휴대폰과 태블릿에서는 패널이 아래에서 올라옵니다.

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/?lang=ko), 이 폴더를 HTTP로 띄운 뒤 <http://localhost:8000/>을 엽니다. 빌드 과정은 없습니다.

```sh
python -m http.server 8000
```

WebGL 2를 지원하는 브라우저와 인터넷 연결이 필요합니다. Three.js 0.170.0을 jsDelivr CDN에서 불러오기 때문입니다. WebGL 2를 쓸 수 없으면 [글로 된 설명](https://protocol314.github.io/LHC/text/ko.html)으로 연결합니다.

인터넷이 없는 컴퓨터에서 쓰려면 `node tools/build-offline.mjs`를 실행합니다. Three.js까지 담은 약 2.6 MB의 묶음이 `dist/offline/`에 만들어집니다. 만들 때 한 번만 인터넷이 필요하며, 사용법은 그 폴더의 `START.ko.txt`에 있습니다.

## 정확도

| 부분 | 근거 | 단순화하거나 가정한 것 |
|---|---|---|
| 링 | LHC 설계 논문의 자석 배열 | 실제는 1.4% 기울었지만 수평으로 그림. 네 실험의 위치는 실제와 45 m 안에서 일치 |
| LHC 터널 | 공개된 단면도, 오차 몇 cm | 색, 케이블, 볼트, 조명 |
| 직선 구간 | Run 3 배열 파일 | 양 끝의 자석을 4.8 m 옮김. 빔 계측기와 작은 보정 자석은 뺌 |
| 수직갱, 공동, 건물 | LHC 설계 보고서와 부지 지도, 오차 몇 m | 수직갱 사이의 지표면, 건물의 세부 모양 |
| 입사 가속기 | CERN 측량·배열 파일, Linac4 설계 보고서 | PS와 부스터 터널의 크기, 장비의 모양과 색 |
| TT10, TI 2, TI 8 | 같은 파일의 자석을 하나씩 따름 | 링에 이어지도록 최대 25 cm 옮김. 접속부의 공간 |
| 다른 실험 | 측량 파일, 부지 지도의 건물 윤곽 | 건물 높이와 내부 장비 대부분. 자리가 없는 전자석은 1,324개 가운데 38개를 뺌 |
| 시뮬레이션 | Run 3 에너지, 2025년과 같은 번치 2,460개 | 도는 바퀴 수, 단계별 빠르기, 채우는 배열 |
| 검출기 | 각 실험의 논문과 설계 파일 | 검출기별 설명서 참고 |

자세한 내용: [메인 링 페이지와 출처](docs/geometry/ring.KO.md) · [PS와 SPS](docs/geometry/ps-sps.md) · [이송선](docs/geometry/transfers.md) · [다른 실험](docs/geometry/areas.md) (뒤의 셋은 영문)

## 파일 구성

```text
index.html, js/, css/       메인 링 페이지
  js/areas/                 다른 실험의 터널, 전자석, 건물
  js/experiments/           LHCf와 AWAKE
  js/injectors/             PS와 SPS 장치의 단면
  js/physics/               에너지, 속력, 자기장, 번치 계산(화면과 분리)
  js/transfers/             TT10, TI 2, TI 8
ATLAS/ CMS/ ALICE/ LHCb/    검출기 페이지
shared/                     모든 페이지의 코드, 스타일, 글(locales/en, locales/ko)
text/                       글로 된 설명(tools/build-text.mjs로 생성)
tools/                      오프라인 묶음, 글 설명, CMS 사건 자료
tests/                      node --test로 실행하는 시험
docs/geometry/              치수의 출처
docs/video/                 1분 소개 영상
docs/qa/                    날짜별 확인 기록
```

각 JavaScript 파일의 첫머리에 그 파일이 하는 일을 적었습니다.

## 출처

주요 자료는 *LHC Machine*(JINST 3 (2008) S08001), LHC 설계 보고서, [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/)입니다. [전체 목록](docs/geometry/ring.KO.md#출처)은 별도 문서에, 검출기별 출처는 각 설명서에 있습니다.

## 라이선스

[MIT](LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다. `CMS/data/`의 사건은 CC0 1.0입니다. GitHub 로고는 GitHub의 자산으로 이 라이선스에 포함되지 않으며, 저장소로 연결하는 데만 사용했습니다.
