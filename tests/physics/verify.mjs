// M1 검산기 · Node.js 24 권장 · 검산기 자체는 외부 의존성, 네트워크, 파일 쓰기 없음
// --reference = 독립 기준식, --baseline = 기존 형상, --app = M1 구현 이후의 모듈
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';

const [mode, repo = '.'] = process.argv.slice(2);
const M = 0.9382720813, c = 299792458, C = 26658.883, slotM = C / 3564;
const lhc = [C, 2803.98], sps = [6911.5038, 741.3], ps = [628.3185, 70.08];
let checks = 0;
function same(actual, expected, name) {
  checks++;
  assert.deepStrictEqual(actual, expected, name);
}
function near(actual, expected, tolerance, name) {
  checks++;
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    name + ' | actual=' + actual + ' expected=' + expected + ' ±' + tolerance);
}
function ref(T, machine) {
  const E = T + M;
  const p = Math.sqrt(T * (T + 2 * M)), beta = p / E;
  return { kineticGeV:T, totalGeV:E, momentumGeVc:p, beta,
    turnsHz: machine ? beta*c/machine[0] : null,
    fieldT: machine ? p/(0.299792458*machine[1]) : null };
}
function compare(actual, expected, label) {
  for (const [key, value] of Object.entries(expected)) {
    const eps = {kineticGeV:1e-8, totalGeV:1e-8, momentumGeVc:1e-8,
      beta:1e-10, turnsHz:1e-3, fieldT:1e-7}[key];
    if (value === null || eps === undefined) same(actual[key], value, label + '.' + key);
    else near(actual[key], value, eps, label + '.' + key);
  }
}
function verifyReferences() {
  const injections = ref(450-M, lhc);
  compare(injections, {momentumGeVc:449.999021827272, beta:0.999997826283,
    turnsHz:11245.47515122766, fieldT:0.535323064201}, 'LHC injection');
  compare(ref(6800-M, lhc), {turnsHz:11245.499488712802, fieldT:8.089343810424}, 'Run 3');
  compare(ref(450-M, sps), {turnsHz:43375.7710349498, fieldT:2.024868697637}, 'SPS');
  compare(ref(5.0317563657407405,ps), {totalGeV:5.970028447041,
    momentumGeVc:5.895836256201, beta:0.987572556563,
    turnsHz:471204.9767522358, fieldT:0.280627752031}, 'PS 51%');
  const offsets = Array.from({length:144}, (_,n) => (43*Math.floor(n/36) + n%36)*slotM);
  near(offsets[143], 1226.7275005611673, 1e-8, '144 centre span');
  same(offsets.filter(x => x <= 474.3450644).length,57,'B1 partial');
  same(offsets.filter(x => x <= 660.4410215).length,75,'B2 partial');
  const legacy = f => Array.from({length:3564},(_,i)=>i/3564)
    .filter(u=>u<=f*.966 && (u/.966*17)%1<=.95).length;
  same([legacy(0),legacy(1/17),legacy(1)],[1,193,3270],'legacy predicate, not pixels');
  console.log('[REFERENCE] PS, SPS, LHC, 144개 중심 간격 및 이전 슬롯 수식 검산 완료');
}
async function load(relative) {
  const path = resolve(repo,relative);
  if (!existsSync(path)) throw new Error('필요한 모듈 없음 | ' + relative + ' | 저장소 경로와 M1 구현 여부 확인');
  return import(pathToFileURL(path).href);
}
async function baseline() {
  const r = await load('js/ring.js'), m = await load('js/survey.js');
  near(r.C,C,1e-9,'ring C');
  near(r.ring.at(-1).s,C,1e-3,'path length');
  const a = r.ring[0], b = r.ring.at(-1);
  near(Math.hypot(a.x-b.x, a.z-b.z),0,1e-3,'closure');
  same(r.magnets.dipole.length,1232,'main dipoles');
  same([m.BOOSTER,m.PS,m.SPS].map(x=>x.bends.length),[32,100,744],'injector bends');
  near(m.SPS.L,sps[0],1e-6,'SPS length');
  near(m.PS.L,ps[0],1e-6,'PS length');
  for (const p of [r.POINT(1),r.POINT(2),r.POINT(5),r.LHCB]) near(r.apart(p),0,1e-6,'IP');
  console.log('[BASELINE] 저장소 기하 모듈 검사 완료');
}
async function app() {
  const {sampleChain} = await load('js/physics/chain.js');
  const {sampleFill} = await load('js/physics/fill.js');
  const point = (i,t,shot) => sampleChain(i,t,shot);
  for (const args of [[-1,.5,0],[5,.5,0],[1.5,.5,0],[4,.1,2],[1,NaN,1],[1,-.01,0],[2,1.01,1]]) {
    checks++;
    assert.throws(()=>point(...args),RangeError,'chain invalid: '+args.join(', '));
  }
  for (const args of [[-1,.1],[5,.5],[1.5,.1],[1,NaN],[1,1.01]]) {
    checks++;
    assert.throws(()=>sampleFill(...args),RangeError,'fill invalid: '+args.join(', '));
  }
  for (const shot of [0,1]) {
    const lab='B'+(shot+1);
    for (const [i,t,seg] of [[0,0,'linac4'],[0,.55,'lt'],[1,.9,'booster'],
      [2,.01,'btp'],[2,.51,'ps'],[3,.01,'tt10'],[3,.99,'sps'],
      [4,.1,shot===0?'ti2':'ti8'],[4,.55,'lhc'],[4,.99,'lhc']]) {
      const a=point(i,t,shot);
      same(a.segmentId,seg,lab+' segment '+i+' '+t);
      if (['linac4','lt','btp','tt10','ti2','ti8'].includes(seg))
        compare(a,{turnsHz:null,fieldT:null},seg);
    }
    compare(point(0,.55,shot),{kineticGeV:.16,totalGeV:null,momentumGeVc:null,bunches:null},lab+' LT');
    compare(point(1,.9,shot),ref(2,[157.08,8.239]),lab+' Booster');
    compare(point(2,.51,shot),ref(5.0317563657407405,ps),lab+' PS');
    compare(point(2,.55,shot),ref(9.644453125,ps),lab+' PS2');
    compare(point(3,.99,shot),ref(450-M,sps),lab+' SPS');
    for(const [t,arrival,n] of [[.1,'before',0],[.55,'partial',shot?75:57],[.99,'complete',144]]) {
      const a=point(4,t,shot);
      compare(a,{...ref(450-M,t===.1?null:lhc),arrival,enteredLhc:n,bunches:144},lab+' TI/LHC '+t);
    }
    same(point(4,.44,shot).segmentId,shot?'lhc':'ti2',lab+' at 44%');
    near(point(4,.55,shot).headDistanceM,shot?38803.258161+660.441:41598.537678+474.345,.002,lab+' at 55%');
    let lastD=-Infinity, lastT=-Infinity, lastCount=0;
    for(let i=0;i<5;i++) {
      const seen = new Set();
      for(let j=0;j<=1000;j++) {
        const a=point(i,j/1000,shot), label=lab+' stage '+i+' sample '+j;
        same(Number.isFinite(a.headDistanceM) && a.headDistanceM>=lastD-1e-6,true,label+' d');
        same(Number.isFinite(a.kineticGeV) && a.kineticGeV>=lastT-1e-9,true,label+' T');
        same(a.beta>=0 && a.beta<1 && Number.isFinite(a.beta),true,label+' beta');
        if(i>0 && j===0) near(a.kineticGeV,lastT,1e-8,label+' boundary T');
        if(i===4) {
          same(Number.isInteger(a.enteredLhc) && a.enteredLhc>=lastCount && a.enteredLhc<=144,true,label+' count');
          same(a.arrival,a.enteredLhc===0?'before':a.enteredLhc===144?'complete':'partial',label+' arrival');
          lastCount=a.enteredLhc;
        }
        if (i>0) compare(a,ref(a.kineticGeV,({booster:[157.08,8.239],ps,sps,lhc})[a.segmentId]),label);
        lastD=a.headDistanceM; lastT=a.kineticGeV; seen.add(a.bunches);
      }
      if(i===2) same([...seen],[3,9,18,36],lab+' split');
      if(i===3) same([...seen],[36,72,108,144],lab+' stacked');
    }
  }
  for(const [i,t,want] of [[0,0,[0,0]],[0,.03,[144,0]],[0,.06,[144,144]],
    [0,1,[2460,2460]],[2,.5,[2460,2460]],[3,1,[0,0]],[4,.5,[0,0]]]) {
    const a=sampleFill(i,t), label='fill '+i+' '+t;
    same(Array.from(a.bunchesByBeam),want,label+' counts');
    for(const beam of [0,1]) {
      const bits=Array.from(a.slotsByBeam[beam]);
      same(bits.length,3564,label+' slots');
      same(bits.every(v=>v===0||v===1),true,label+' binary');
      same(bits.reduce((s,n)=>s+n,0),want[beam],label+' occupancy');
    }
  }
  const masks=[new Uint8Array(3564),new Uint8Array(3564)];
  for (let k=1;k<=36;k++) {
    const beam=(k-1)%2, row=Math.floor((k-1)/2);
    for (const delta of [-1e-9,0,1e-9]) {
      if(delta===0) for(let n=0;n<(row===17?12:144);n++)
        masks[beam][row*190+Math.floor(n/36)*43+(n%36)]=1;
      const a=sampleFill(0,k/37+delta);
      for (let b=0;b<2;b++) {
        same(Array.from(a.slotsByBeam[b]),Array.from(masks[b]),'injection '+k+' delta='+delta+' beam '+b);
        same(a.bunchesByBeam[b],masks[b].reduce((s,x)=>s+x,0),'sum injection '+k);
      }
    }
  }
  for(const [t,E] of [[0,450],[.5,3625],[1,6800]]) compare(sampleFill(1,t),ref(E-M,lhc),'ramp '+t);
  for (let j=0;j<=1000;j++) {
    const a=sampleFill(3,j/1000);
    for(let b=0;b<2;b++) {
      const bits=a.slotsByBeam[b];
      same(bits.length===3564 && bits.every((v,n)=>v===0 || (v===1 && masks[b][n]===1)),true,'dump subset '+j+' '+b);
      const n=bits.reduce((s,v)=>s+v,0);
      same(a.bunchesByBeam[b],n,'dump sum '+j+' '+b);
      if(j===0 || j/1000*(C+900)>=C) same(n,j===0?2460:0,'dump boundary '+j);
      masks[b].set(bits);
    }
  }
  compare(sampleFill(0,0),{...ref(450-M,lhc),quantityContext:'setpoint'},'empty injection');
  compare(sampleFill(0,.06),{...ref(450-M,lhc),quantityContext:'beam'},'fill injection');
  compare(sampleFill(2,.5),ref(6800-M,lhc),'collisions');
  const empty={turnsHz:null,totalGeV:null,kineticGeV:null,momentumGeVc:null,beta:null,quantityContext:'setpoint'};
  compare(sampleFill(3,1),empty,'dump end');
  for (const [t,E] of [[0,6800],[1,450]]) compare(sampleFill(4,t),{...empty,fieldT:ref(E-M,lhc).fieldT},'ramp down '+t);
  compare(sampleFill(4,.5),empty,'ramp down');
  console.log('[APP] 순수 계산 함수 대조 완료 | 화면·셰이더 QA는 별도');
}
try {
  if(!['--reference','--baseline','--app'].includes(mode))
    throw new Error('node verify.mjs --reference | --baseline <repo> | --app <repo>');
  verifyReferences();
  if(mode!=='--reference') await baseline();
  if(mode==='--app') await app();
  console.log('PASS '+mode+' | assertions='+checks);
} catch (e) {
  console.error('FAIL '+(mode||'')+' | '+e.message);
  process.exitCode=1;
}
