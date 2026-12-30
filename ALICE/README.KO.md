# ALICE 검출기 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/ALICE/?lang=ko)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

[English](README.md) | 한국어

[![ALICE 검출기 3D 단면 모델](assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/?lang=ko)

CERN 대형 강입자 충돌기(LHC)의 ALICE 검출기를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 장면의 1단위가 1 m입니다. 납 원자핵이 충돌할 때 생기는 뜨겁고 밀도 높은 물질을 연구합니다. 붉은 자석은 예전 L3 실험에서 쓰던 것이고, 한쪽에는 뮤온을 추적하는 장치가 따로 있습니다.

개인이 만든 독립 프로젝트이며 CERN이나 ALICE 협력단과 제휴하거나 승인을 받은 것이 아닙니다. [LHC 전체 1:1 모델](../README.KO.md)의 한 페이지입니다.

페이지는 영어와 한국어를 지원하며, 위쪽의 **EN**과 **KO**로 언어를 바꿀 수 있습니다. 이 설명서의 링크는 한국어 화면으로 열립니다.

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/ALICE/?lang=ko), [저장소를 내 컴퓨터에서 띄운 뒤](../README.KO.md#실행-방법) <http://localhost:8000/ALICE/>를 엽니다.

조작법, 단면 자르기, 걷기 모드는 모든 검출기 페이지가 같습니다. 자세한 내용은 [ATLAS 설명서](../ATLAS/README.KO.md#조작)에 있습니다.

## 모델에 포함된 부분

Run 3 구성을 기준으로 만들었습니다.

- **궤적 측정과 트리거:** ITS2, MFT, 시간 투영 체임버(TPC), FIT
- **입자 식별:** TRD, 비행시간 검출기(TOF), HMPID
- **열량계:** EMCal, DCal, PHOS
- **뮤온 팔:** 앞쪽 흡수체, 빔 차폐, 뮤온 궤적 체임버, 뮤온 필터(철벽), 뮤온 식별기
- **자석:** L3 자석, 쌍극자 자석, 보정 자석
- **빔 파이프와 구조물:** 빔 파이프, 공간 프레임, 콘크리트 차폐벽, 받침, 통로, 지하 공동 UX25

## 정확도

치수는 ALICE 협력단이 공개한 Run 3 설계 코드에서 가져왔습니다. 치수만 참고했고 코드나 파일은 복사하지 않았습니다.

- 케이블, 냉각관, 볼트, 공간 프레임의 레일은 단순화했습니다.
- 양쪽 통로와 그 높이는 공식 수치가 아니라 모델에서 정한 값입니다.

치수를 바꾸려면 `js/detector/`의 해당 파일을 고치면 됩니다. 여러 파일이 함께 쓰는 값은 `js/dims.js`에, 실제 치수가 들어간 무늬는 `js/patterns.js`에 있습니다.

## 출처

- [AliceO2Group/AliceO2](https://github.com/AliceO2Group/AliceO2), `Detectors/`

## 라이선스

[MIT](../LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다.
