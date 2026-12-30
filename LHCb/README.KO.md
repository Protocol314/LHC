# LHCb 검출기 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/LHCb/?lang=ko)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

[English](README.md) | 한국어

[![LHCb 검출기 3D 단면 모델](assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/?lang=ko)

CERN 대형 강입자 충돌기(LHC)의 LHCb 검출기를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 장면의 1단위가 1 m입니다. 보텀 쿼크가 든 입자는 빔 가까이로 날아가기 때문에 충돌점의 한쪽만 봅니다. 검출기 길이는 21 m이고, 충돌점은 공동의 한쪽 끝에 있습니다.

개인이 만든 독립 프로젝트이며 CERN이나 LHCb 협력단과 제휴하거나 승인을 받은 것이 아닙니다. [LHC 전체 1:1 모델](../README.KO.md)의 한 페이지입니다.

페이지는 영어와 한국어를 지원하며, 위쪽의 **EN**과 **KO**로 언어를 바꿀 수 있습니다. 이 설명서의 링크는 한국어 화면으로 열립니다.

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/LHCb/?lang=ko), [저장소를 내 컴퓨터에서 띄운 뒤](../README.KO.md#실행-방법) <http://localhost:8000/LHCb/>를 엽니다.

조작법, 단면 자르기, 걷기 모드는 모든 검출기 페이지가 같습니다. 자세한 내용은 [ATLAS 설명서](../ATLAS/README.KO.md#조작)에 있습니다.

## 모델에 포함된 부분

Run 3 구성을 기준으로 만들었습니다.

- **궤적 측정:** 꼭짓점 검출기(VELO), 상류 궤적 검출기(UT), SciFi 궤적 검출기
- **입자 식별:** RICH 1, RICH 2
- **열량계:** 중성자 차폐체, 전자기·강입자 열량계
- **뮤온 검출기:** M2~M5 스테이션의 체임버 1,104개, 철 필터
- **자석:** 쌍극자 자석, 보정 자석 3개
- **빔 파이프와 구조물:** 빔 파이프, VELO 진공 용기, 콘크리트 구조물, 갠트리, 통로, 지하 공동 UX85

## 정확도

치수는 LHCb 협력단이 공개한 Run 3 설계 자료에서 가져왔습니다. 치수만 참고했고 코드나 파일은 복사하지 않았습니다.

- 갠트리, 받침, VELO 진공 용기의 덮개, 통로는 단순화했습니다. 통로 높이는 모델에서 정한 값입니다.
- 자석 요크에서 코일이 들어가는 홈은 코일과 겹치지 않도록 원본보다 조금 가파르게 만들었습니다.
- 실제 빔은 공동 바닥에 대해 3.6 mrad 기울어 있지만 모델에서는 수평입니다.

치수를 바꾸려면 `js/detector/`의 해당 파일을 고치면 됩니다. 여러 파일이 함께 쓰는 값은 `js/dims.js`에, 실제 치수가 들어간 무늬는 `js/patterns.js`에 있습니다.

## 출처

- [lhcb/Detector](https://gitlab.cern.ch/lhcb/Detector), `compact/components`

## 라이선스

[MIT](../LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다.
