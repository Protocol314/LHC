// 메인 링 페이지와 검출기 페이지가 함께 쓰는 한국어 문구
export default {
  lang: { choose: '언어' },
  ui: {
    hide: '패널 숨기기', hideTitle: '모든 패널 숨기기 (H)', show: '패널 보기', showTitle: '모든 패널 보기 (H)', labels: '이름표', views: '시점', display: '표시',
    loading: '모델을 만드는 중', shaders: '셰이더를 준비하는 중', building: '만드는 중: {name}', words: '용어 풀이', scale: '1단위 = 1 m, 실제 크기', more: '더 보기', less: '줄이기', close: '닫기', text: '글로 읽기',
  },
  share: {
    button: '이 장면 공유', address: '이 장면의 주소', copied: '복사했습니다. 주소를 열면 이 장면이 정지한 채로 나옵니다.', copy: '여기서는 자동으로 복사할 수 없습니다. 주소를 선택해 직접 복사해 주세요.',
    limits: '마지막으로 고른 시점이 저장됩니다. 손으로 돌린 시점과 걸어간 위치는 저장되지 않습니다.', local: '지금 이 컴퓨터에서만 실행 중이라 다른 컴퓨터에서는 이 주소가 열리지 않습니다.',
    refused: '이 링크로는 장면을 열 수 없어 정지된 시작 화면을 보여 줍니다.', ignored: '이 페이지에 없는 항목이 링크에 있어 그 부분은 뺐습니다.',
  },
  sketch: { tracks: '궤적은 설명용 그림' },
  source: { published: '공개 자료', calculated: '계산값', estimated: '추정', illustrative: '설명용', more: '이 값의 근거', read: '출처' },
  word: {
    bunch: { name: '번치', text: '약 천억 개의 입자가 가까이 모여 함께 나는 묶음입니다. 빔은 이런 묶음이 줄지어 있는 것입니다.' },
    injection: { name: '입사', text: '작은 가속기에서 나온 입자를 다음 단계의 더 큰 가속기 궤도에 넣는 일입니다.' },
    cavity: { name: '가속 공동', text: '전기장이 앞뒤로 진동하는 금속 용기입니다. 입자를 앞으로 밀어 에너지를 높입니다.' },
    dipole: { name: '쌍극자 자석', text: '극이 두 개인 자석입니다. 빔의 방향을 바꾸지만 빠르게 하지는 않습니다.' },
    quadrupole: { name: '사극자 자석', text: '극이 네 개인 자석입니다. 렌즈처럼 작용해 빔을 가늘게 유지합니다.' },
    transfer: { name: '이송선', text: '빔 파이프와 자석이 있는 터널입니다. 입자는 이 길을 한 번만 지나 다음 가속기로 갑니다.' },
    dump: { name: '빔 덤프', text: '필요 없게 된 빔을 흡수하는 커다란 흑연 덩어리입니다. 빠르게 켜지는 자석이 빔을 이곳으로 보냅니다.' },
    detector: { name: '검출기', text: '충돌 지점을 둘러싸고, 충돌에서 튀어나온 입자를 기록하는 장치입니다.' },
  },
  part: {
    covered: '현재 시점에서 가려짐', unnamed: '표시 가능한 라벨 없음',
    components: '구성 요소', panel: '단면과 정보', panelLabel: '단면과 정보', section: '단면 자르기', cutType: '자르는 방식', none: '없음', wedge: '쐐기', side: '옆면', cross: '가로',
    dimensions: '치수선', sharp: '고해상도로 그리기', reset: '시점과 설정 초기화', back: 'LHC 링으로 돌아가기',
    nothing: '선택한 부품 없음', nothingWalk: '부품이나 목록의 이름을 누르면 제원과 불투명도가 나옵니다. 바닥이나 통로를 누르면 그곳으로 걸어갑니다.', nothingOrbit: '모델이나 목록의 이름을 누르면 제원과 불투명도가 나옵니다. 모델을 두 번 누르면 그 점을 중심으로 돌려 볼 수 있습니다.',
    opacity: '불투명도', uncut: '이 부품은 자르지 않기', only: '이것만 보기', all: '모두 보기', zoom: '가까이 보기', showPart: '{name} 표시', clear: '켜져 있지만 불투명도가 0%입니다', selected: '선택: {name}',
    azimuth: '시작 방위각', opening: '벌어진 각도', from: '자르기 시작하는 z', full: '전체 길이', planeX: '자르는 면 x', planeZ: '자르는 면 z', degrees: '{n}도', metres: '{n}미터', percent: '{n}퍼센트',
  },
  walk: {
    mode: '카메라 방식', orbit: '둘러보기', walk: '걷기', down: '아래층', downTitle: '한 층 아래로 (Q)', up: '위층', upTitle: '한 층 위로 (E)', move: '이동', left: '왼쪽', forward: '앞', backward: '뒤', right: '오른쪽',
    floor: '공동 바닥', deck: '통로 {n}층 (전체 {all}층)', drag: '화면을 끌어 둘러보기', click: '화면을 누르면 둘러보기 시작', mouse: '마우스를 움직여 둘러보기',
    kWalk: '걷기', kRun: '달리기', kLevel: '층 이동', kViews: '시점', kHide: '패널 숨기기', kCursor: '커서',
  },
  demo: {
    title: '입자별 신호', electron: '전자', photon: '광자', muon: '뮤온', badge: '설명용 예시', end: '끝내기', ended: '설명을 마쳤습니다', walk: '보행 종료 후 보기', shown: '숨겨져 있던 부품 {n}개를 설명하는 동안 표시합니다',
    step: '신호 {i}/{n}', prev: '이전', next: '다음', play: '경로 재생', stop: '멈춤', gone: '부품이 꺼져 있거나 잘려 나가서 이 신호가 보이지 않습니다.', again: '다시 표시', via: '지나는 자기장과 물질', from: '설명의 근거',
    kind: { track: '궤적의 점', emDeposit: '에너지 침적', muonStation: '뮤온 체임버 층' },
    note: {
      electron: '휜 정도로 운동량을, 휜 방향으로 전하의 부호를 알 수 있습니다. 휜 모양만으로는 전자와 뮤온을 가릴 수 없고, 궤적 끝에 에너지가 모두 쌓였는지를 보고 구별합니다.',
      photon: '광자는 전하가 없어서 궤적을 남기지 않고 곧게 날아갑니다. 물질 안에서 전자와 양전자로 바뀌는 때도 있으며, 그러면 그 자리에서 궤적 두 개가 시작됩니다. 이 예시는 바뀌지 않은 광자입니다.',
      muon: '뮤온은 열량계를 포함한 모든 층에서 에너지를 조금씩 잃지만 멈추지는 않습니다. 그래서 두꺼운 물질 뒤에 있는 체임버에 기록됩니다.',
    },
    drift: { name: '드리프트 체임버 단면: 궤적에서 떨어져 나온 전자가 끝판으로 흘러갑니다', plate: '끝판', middle: '중앙 전극', electrons: '떨어져 나온 전자가 바깥으로 이동' },
    compareTitle: '네 검출기 비교', compareHow: '{name}: 날아가는 방향과 신호를 기록하는 장치입니다. 이름을 누르면 그 검출기로 갑니다.',
    compare: {
      electron: { ATLAS: '바깥쪽. 실리콘과 빨대 모양 튜브, 이어서 액체 아르곤과 납', CMS: '바깥쪽. 실리콘만 쓴 궤적 검출기, 이어서 결정', ALICE: '바깥쪽. 실리콘과 큰 기체 체임버, 이어서 납과 섬광체', LHCb: '앞쪽. 자석 앞뒤의 실리콘과 섬유, 이어서 납과 섬광체' },
      photon: { ATLAS: '바깥쪽. 액체 아르곤과 납에서만', CMS: '바깥쪽. 결정에서만', ALICE: '바깥쪽. 납과 섬광체, 또는 PHOS의 결정', LHCb: '앞쪽. 납과 섬광체에서만' },
      muon: { ATLAS: '바깥쪽. 궤적 검출기, 이어서 토로이드 자기장 속의 체임버', CMS: '바깥쪽. 궤적 검출기, 이어서 철 요크 사이의 체임버', ALICE: '한쪽 방향, 흡수체 뒤. 쌍극자 자석 앞뒤의 체임버', LHCb: '앞쪽. 궤적 검출기, 이어서 철벽 사이의 체임버' },
    },
  },
};
