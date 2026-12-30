# CMS 검출기 1:1 모델

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/CMS/?lang=ko)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

[English](README.md) | 한국어

[![CMS 검출기 3D 단면 모델](assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/?lang=ko)

CERN 대형 강입자 충돌기(LHC)의 CMS 검출기를 실제 크기로 재현한 인터랙티브 3D 모델입니다. Three.js로 만들었고, 장면의 1단위가 1 m입니다. 길이 21.6 m, 폭 15 m로 ATLAS보다 작지만 무게는 두 배입니다. 3.8 T 솔레노이드를 두꺼운 철 요크가 감싸고 있기 때문입니다.

개인이 만든 독립 프로젝트이며 CERN이나 CMS 협력단과 제휴하거나 승인을 받은 것이 아닙니다. [LHC 전체 1:1 모델](../README.KO.md)의 한 페이지입니다.

페이지는 영어와 한국어를 지원하며, 위쪽의 **EN**과 **KO**로 언어를 바꿀 수 있습니다. 이 설명서의 링크는 한국어 화면으로 열립니다.

## 실행 방법

[웹에서 바로 열거나](https://protocol314.github.io/LHC/CMS/?lang=ko), [저장소를 내 컴퓨터에서 띄운 뒤](../README.KO.md#실행-방법) <http://localhost:8000/CMS/>를 엽니다.

조작법, 단면 자르기, 걷기 모드는 모든 검출기 페이지가 같습니다. 자세한 내용은 [ATLAS 설명서](../ATLAS/README.KO.md#조작)에 있습니다.

## 모델에 포함된 부분

Run 3 구성을 기준으로 만들었습니다.

- **궤적 검출기:** 픽셀 검출기, 안쪽·바깥쪽 스트립 궤적 검출기, 스트립 엔드캡
- **열량계:** 결정 열량계(EB, EE), 강입자 열량계(HB, HE, HO), 전방 열량계(HF)
- **자석과 요크:** 초전도 솔레노이드, 배럴 휠 5개, 엔드캡 디스크
- **뮤온 체임버:** DT, CSC, RPC, GEM
- **빔 파이프와 구조물:** 빔 파이프, 전방 차폐체, 받침, 전자 장비 통로, 지하 공동 UXC55

## 실제 공개 사건

오른쪽 패널의 **실제 공개 사건**에서는 CMS가 2010년에 기록한 충돌 12개를 볼 수 있습니다. 사건마다 뮤온이 두 개씩 있습니다. 하나를 골라 두 뮤온의 전하와 에너지, 운동량을 비교하고, 쌍의 질량을 계산하는 과정을 따라가 보세요. 공개된 질량과 표의 값으로 계산한 질량, 두 값의 차이는 따로 표시합니다.

자료는 CERN Open Data의 [레코드 700](https://opendata.cern.ch/record/700)입니다(T. McCauley, 2014, CC0 1.0). 12개를 고른 방법과 파일을 다시 만드는 방법은 [data/dimuons-v1](data/dimuons-v1/README.md)(영문)에 있습니다. 작은 그림은 뮤온의 방향만 나타냅니다. 원본에 센서 신호가 없으므로 모델에도 그리지 않았습니다.

## 정확도

치수는 CMS 협력단이 공개한 Run 3 설계 파일에서 가져왔습니다. 치수만 참고했고 코드나 파일은 복사하지 않았습니다.

- 볼트, 케이블, 냉각관, 전자회로 상자는 단순화했고 위치도 대략적입니다.
- 공동 바닥과 전자 장비 통로의 높이는 설계 파일을 따랐고, 난간과 기둥, 장비함은 단순화했습니다.

치수를 바꾸려면 `js/detector/`의 해당 파일을 고치면 됩니다. 여러 파일이 함께 쓰는 값은 `js/dims.js`에, 실제 치수가 들어간 무늬는 `js/patterns.js`에 있습니다.

## 출처

- [cms-sw/cmssw](https://github.com/cms-sw/cmssw), `Geometry/*CommonData`

## 라이선스

[MIT](../LICENSE) 라이선스입니다. 별도로 불러오는 Three.js에는 자체 MIT 라이선스가 적용됩니다. `data/`의 사건은 CC0 1.0입니다.
