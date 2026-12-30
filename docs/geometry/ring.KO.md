# 메인 링 페이지의 정확도와 출처

[English](ring.md) | 한국어

메인 링 페이지에서 공개 자료를 따른 부분과 단순화하거나 가정한 부분을 적었습니다. 짧은 표는 [README](../../README.KO.md#정확도)에 있고, 검출기 페이지는 각 설명서에서 다룹니다.

## 모양과 위치

링 모양은 LHC 설계 논문의 자석 배열을 따릅니다. 실제 링은 1.4% 기울어 있지만 모델에서는 수평입니다. 네 실험의 위치는 실제와 45 m 안에서 일치합니다. 입사 가속기는 CERN이 공개한 빔 광학·측량 자료의 공통 좌표계를 따릅니다. TI 2와 TI 8의 끝은 모델의 링과 3 m 안에서 만나며, 이 차이는 각 선의 마지막 900 m에 나누어 맞췄습니다. PS 측량 파일은 부스터와 SPS로 이어지는 선에 맞도록 90° 돌려 썼습니다. Linac4와 부스터 사이의 굽은 구간은 근사입니다. 높이는 LHC 평면에서 잽니다.

## 입사 가속기

SPS, PS, 부스터의 자석, 가속 공동, 킥커, 셉텀은 CERN의 배열 파일에 나온 위치에 있고, Linac4는 설계 보고서를 따릅니다. SPS 터널과 Linac4 터널의 단면은 공개된 치수입니다. PS는 빔 높이만 공개되어 있어 터널 크기를 그림에서 어림했고, 부스터 터널도 추정한 크기입니다. 장비 모양은 사진과 도면을 단순화했으며 색은 실제와 조금 다를 수 있습니다. 작은 계측기는 넣지 않았습니다. 단면으로 보여 주는 자석의 속은 일부가 추정이며, 어떤 값이 추정인지는 [치수 목록](ps-sps.md)에 적었습니다.

## 이송선

TT10, TI 2, TI 8도 같은 측량 파일과 배열 파일의 자석을 하나씩 따라갑니다. 링에 닿기 전 12~120 m 구간에서는 링의 빔 파이프에 이어지도록 최대 25 cm까지 옮겼습니다. TI 2와 TI 8 터널의 폭 3 m는 공개된 값입니다. TT10 터널의 폭, 여섯 접속부의 넓은 공간, 자석의 모양과 색은 추정입니다. 링 바로 옆의 좁은 구간에서는 작은 자석과 계측기 일부를 뺐습니다. CERN이 TT2라고 부르는 첫 구간도 이 모델에서는 TT10에 넣었습니다. 자세한 내용은 [이송선 자료](transfers.md)에 있습니다.

## 입사 과정

입사 과정은 최근 몇 년간 쓴 표준 빔을 따릅니다. 부스터가 한 번에 번치 3개를 보내고, PS가 이를 36개로 나누며, SPS는 2025년처럼 네 묶음을 모읍니다. 번치와 묶음 사이의 거리는 실제와 같고, 에너지, 속력, 초당 회전수, 쌍극자 자기장은 서로 맞게 계산한 값입니다. 도는 바퀴 수는 실제보다 훨씬 적고, 화면에서의 빠르기는 단계마다 다릅니다. 한 단계 안에서 에너지가 오르는 모양은 단순화했습니다. 자석 바로 옆에서는 빔이 걷는 속도로 계속 지나가는 모습으로 그리며, 이때 보이는 점의 수는 번치 수가 아닙니다.

## 에너지 표기

입사 가속기의 에너지는 운동에너지 T로, LHC의 에너지는 총에너지 E = T + 0.938 GeV로 나타냅니다. CERN에서 쓰는 방식이며 패널에는 두 값이 함께 나옵니다. 초당 회전수와 쌍극자 자기장은 링에만 있는 값이라 이송선에서는 표시하지 않습니다.

## LHC 충전 과정

LHC 충전 과정은 수업용으로 만든 예시입니다. 빔마다 번치 144개 묶음 17개와 12개 묶음 하나를 넣어 2025년과 같은 2,460개를 채웁니다. 실제 LHC는 다른 배열로 20번에 나누어 넣었습니다. 에너지는 Run 3의 빔당 6.8 TeV, 충돌 13.6 TeV를 따르며 설계값은 빔당 7 TeV입니다. 그래프의 가로 폭은 시간이 아니라 단계별 진행률입니다.

## LHC 터널과 직선 구간

LHC 터널은 설계 논문의 단면도에서 몇 cm 오차로 읽은 치수를 따릅니다. 색, 케이블, 볼트, 조명과 받침의 간격은 대표적인 모습으로 만들었습니다. 직선 구간의 주요 자석, 가속 공동, 콜리메이터, 킥커, 셉텀은 Run 3 배열 파일의 위치를 따릅니다. 양 끝의 자석은 모델의 원호에 맞춰 4.8 m 안쪽으로 옮겼습니다. 모양은 공개된 도면과 치수가 있으면 그것을 따랐고, 나머지는 대표적인 모습으로 만들었습니다. 상온 편향 자석의 녹색 같은 색도 모델에서 정한 것입니다. 빔 계측기와 작은 보정 자석, Point 4의 클라이스트론은 넣지 않았습니다. 덤프 선은 아래 자석에 닿지 않도록 계산값보다 10 cm 높였습니다. 빔은 화면에 표시된 배율만큼 실제보다 느리게 움직입니다.

## 수직갱, 공동, 건물, 지표면

수직갱, 공동, 지상 건물의 폭, 깊이, 높이는 LHC 설계 보고서의 표를 따릅니다. 위치는 보고서의 배치도에서 몇 m 오차로 읽었고, Point 1은 CERN 부지 지도에서 읽었습니다. 건물 아래에 있어야 하는 수직갱이 모두 그 건물 아래에 놓이는지 확인했습니다. 지표면의 높이는 수직갱 깊이로 계산했습니다. Point 3에서 본 수직갱과 LHC를 잇는 터널은 수평이라고 가정했습니다. 수직갱 사이의 지표면은 보간한 것이라 실제 언덕을 따르지 않으며, 수직갱 주변은 평평하게 그렸습니다. 보고서 이후에 지은 건물은 없습니다. 공동과 터널 안이 보이도록 보는 쪽의 벽은 그리지 않으며, 자석이나 검출기 바로 옆에서는 공동의 벽을 모두 숨깁니다. 둥근 천장, 창문, 문, 승강기 탑은 대표적인 모습입니다.

## 납 이온과 다른 실험

LEIR와 Linac3 이송선의 자석은 CERN 측량 파일의 위치에 있고, Linac3는 배치도를 따릅니다. 장비의 모양과 색, LEIR 자석이 열린 방향, 차폐 블록, 전원 장치는 대표적인 모습입니다. 다른 실험으로 가는 빔 라인도 측량 파일을 따릅니다. 실험 건물의 윤곽은 부지 지도에서 읽었고 높이는 어림했으며, 건물 안의 장비는 대부분 예시입니다. 측량 자료와 가정한 값은 [areas.md](areas.md)에 나누어 적었습니다. North Area의 두 건물은 뮤온 빔 라인의 끝에 맞춰 놓았습니다.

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
