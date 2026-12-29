# 대형 강입자 충돌기(LHC) 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | 한국어

[![검출기 네 개의 단면 모델을 제자리에 놓은 대형 강입자 충돌기 링](assets/og-image.jpg)](https://protocol314.github.io/LHC/)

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

## 메인 링 페이지

- **실제 모양:** 링은 완전한 원이 아닙니다. 공개된 자석 배열대로 자석을 하나씩 이어, 원호 8개와 528 m 직선 구간 8개로 만들었습니다. 오른쪽 패널의 **Compare with a perfect circle**을 켜면 원과 비교할 수 있습니다.
- **가속기 운전 한 주기:** 입사, 가속, 충돌, 빔 덤프, 감속까지 양성자를 따라가며 에너지, 속력, 쌍극자 자기장의 변화를 봅니다. 단계를 누르면 그 단계로 바로 이동합니다.
- **제어실 화면 같은 구성:** 실제로 공개되는 [LHC 상태 화면](https://op-webtools.web.cern.ch/vistar/?usr=LHC1)의 배치를 따랐습니다. 위쪽에 빔 모드가, 아래쪽에 에너지와 번치 수 그래프, 설명, 두 빔의 상태표가 있습니다. 값은 모두 시뮬레이션입니다.
- **모든 배율:** 링 전체에서 터널 속 자석 하나까지 이어서 확대할 수 있습니다.

직사각형의 길이는 실제 직선 구간 528 m와 같지만 폭은 실제 비율이 아닙니다. 수십 m짜리 검출기는 27 km 링 옆에서 보이지 않기 때문입니다.

| 동작 | 결과 |
|---|---|
| 끌기 | 회전 |
| 휠 또는 두 손가락 벌리기 | 포인터 쪽으로 확대·축소 |
| 오른쪽 버튼으로 끌기 | 이동 |
| 직사각형이나 이름 클릭 | 그곳으로 이동하고 정보 표시 |
| 스페이스 | 재생·일시 정지 |
| H | 패널 숨기기·보이기 |

## 검출기 페이지

네 페이지의 조작법은 같습니다. 부품을 누르면 제원이 나오고, 세 가지 방식으로 단면을 자를 수 있습니다. **Walk**를 누르면 공동 바닥과 통로를 걸으며 눈높이에서 볼 수 있습니다. 전체 조작법은 [ATLAS 설명서](ATLAS/README.KO.md#조작)에 있습니다.

## 파일 구성

```text
index.html, js/, css/   메인 링 페이지
  js/ring.js            자석 배열로 계산한 링 모양
  js/machine.js         터널, 자석, 위치 표시
  js/beams.js           빔과 운전 단계
  js/previews.js        간소화된 검출기
  js/text.js            설명과 수치
ATLAS/ CMS/ ALICE/ LHCb/
  js/config.js          시점, 단면, 이름표, 통로와 장애물 설정
  js/dims.js            여러 파일이 함께 쓰는 치수
  js/patterns.js        내부 구조를 그리는 GLSL 패턴
  js/detector/          검출기 그룹별 파일
shared/                 모든 검출기 페이지가 함께 쓰는 코드와 스타일
```

메인 링 페이지도 `shared/css/style.css`와 `shared/js/`의 보조 함수 몇 개를 씁니다. `shared/`의 파일별 설명은 [ATLAS 설명서](ATLAS/README.KO.md#파일-구성)에 있습니다.

## 정확도

링 모양은 LHC 설계 논문의 자석 배열을 따릅니다. 실제 링은 1.4% 기울어 있지만 모델에서는 수평입니다. 네 실험의 위치는 실제와 45 m 안에서 일치합니다. 터널과 자석은 단순화했고, 빔은 화면에 표시된 배율만큼 실제보다 느리게 움직입니다.

검출기별 출처와 단순화한 부분은 각 설명서에 적었습니다.

## 출처

- L. Evans, P. Bryant (편), *LHC Machine*, JINST 3 (2008) S08001
- 검출기별 설명서에 적은 논문과 설계 자료

## 라이선스

[MIT](LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다. GitHub 로고는 GitHub의 자산으로 이 라이선스에 포함되지 않으며, 저장소로 연결하는 데만 사용했습니다.
