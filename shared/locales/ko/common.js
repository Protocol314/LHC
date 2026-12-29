// 메인 링 페이지와 검출기 페이지가 함께 쓰는 한국어 문구
export default {
  lang: { choose: '언어' },
  ui: {
    hide: '패널 숨기기', hideTitle: '모든 패널 숨기기 (H)', show: '패널 보기', showTitle: '모든 패널 보기 (H)', labels: '이름표', views: '시점', display: '표시',
    loading: '모델을 만드는 중', shaders: '셰이더를 준비하는 중', building: '만드는 중: {name}', words: '용어 풀이', scale: '1단위 = 1 m, 실제 크기',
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
};
