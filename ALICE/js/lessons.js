// The three example particles of ALICE. The points were taken once from a curve in a simplified field and checked against the parts of the model. Fields are described in shared/js/lessons/model.js
export const lessons = [
  { siteId: 'ALICE', demoId: 'electron', viewId: 'beamView', pose: [-1.4,1.9,11.5,-1.4,1.9,0], cut: { mode: 'z', z: 0.7 },
    pathM: [[0,0,0],[-0.014,0.021,0.003],[-0.019,0.029,0.004],[-0.022,0.033,0.005],[-0.11,0.159,0.023],[-0.138,0.2,0.029],[-0.161,0.232,0.034],[-0.196,0.281,0.041],[-0.225,0.321,0.047],[-0.326,0.456,0.067],[-0.499,0.68,0.101],[-0.568,0.765,0.114],[-0.676,0.895,0.135],[-0.759,0.993,0.15],[-0.861,1.109,0.169],[-0.96,1.22,0.186],[-1.048,1.315,0.202],[-1.168,1.44,0.223],[-1.244,1.519,0.236],[-1.378,1.652,0.259],[-1.442,1.714,0.269],[-1.561,1.826,0.289],[-1.649,1.907,0.303],[-1.857,2.092,0.337],[-2.073,2.274,0.371],[-2.291,2.447,0.404],[-2.517,2.617,0.438],[-2.743,2.779,0.471],[-2.977,2.937,0.505],[-3.212,3.086,0.539]],
    signals: [
      { partId: 'its', pointIndex: 8, layers: [1, 2, 3, 4, 5, 7, 8], kind: 'track', explanationKey: 'signal.electron.its' },
      { partId: 'tpc', pointIndex: 17, layers: [11, 13, 15, 17, 19, 21], kind: 'track', explanationKey: 'signal.electron.tpc', figure: 'drift' },
      { partId: 'emcal', pointIndex: 29, layers: [29], kind: 'emDeposit', explanationKey: 'signal.electron.emcal' },
    ], via: ['l3', 'trd', 'tof'], viaKey: 'signal.electron.via', sourceIds: ['alice-jinst', 'alice-tpc'] },
  { siteId: 'ALICE', demoId: 'photon', viewId: 'beamView', pose: [-1.4,1.9,11.5,-1.4,1.9,0], cut: { mode: 'z', z: 0.7 },
    pathM: [[0,0,0],[-3.149,3.149,0.534]],
    signals: [
      { partId: 'emcal', pointIndex: 1, layers: [1], kind: 'emDeposit', explanationKey: 'signal.photon.emcal' },
    ], via: ['its', 'tpc', 'trd', 'tof'], viaKey: 'signal.photon.via', sourceIds: ['alice-jinst', 'cms-egamma'] },
  { siteId: 'ALICE', demoId: 'muon', viewId: 'muonArm', pose: [33,1.5,-8.4,0,0.3,-8.4], cut: { mode: 'x', x: 0 },
    pathM: [[0,0,0],[-0.012,0.052,-0.467],[-0.014,0.06,-0.537],[-0.018,0.075,-0.676],[-0.02,0.084,-0.76],[-0.104,0.404,-3.656],[-0.156,0.577,-5.246],[-0.207,0.741,-6.746],[-0.238,0.84,-7.66],[-0.306,1.019,-9.641],[-0.309,1.026,-9.726],[-0.345,1.095,-10.788],[-0.384,1.151,-11.936],[-0.414,1.181,-12.815],[-0.458,1.222,-14.113],[-0.526,1.286,-16.086],[-0.56,1.318,-17.09],[-0.588,1.344,-17.904]],
    signals: [
      { partId: 'mft', pointIndex: 4, layers: [1, 2, 3, 4], kind: 'track', explanationKey: 'signal.muon.mft' },
      { partId: 'mch', pointIndex: 14, layers: [6, 7, 10, 13, 14], kind: 'track', explanationKey: 'signal.muon.mch' },
      { partId: 'mid', pointIndex: 16, layers: [15, 16], kind: 'muonStation', explanationKey: 'signal.muon.mid' },
    ], via: ['abs', 'dip', 'filter'], viaKey: 'signal.muon.via', sourceIds: ['alice-jinst'] },
];
