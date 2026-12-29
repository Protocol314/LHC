// The three example particles of ATLAS. The points were taken once from a curve in a simplified field and checked against the parts of the model. Fields are described in shared/js/lessons/model.js
export const lessons = [
  { siteId: 'ATLAS', demoId: 'electron', viewId: 'innerDetector', pose: [0.3,0.78,4.3,0.3,0.78,0], cut: { mode: 'z', z: 0.4 },
    pathM: [[0,0,0],[0.017,0.025,0.004],[0.03,0.045,0.008],[0.049,0.074,0.013],[0.066,0.099,0.018],[0.106,0.161,0.029],[0.164,0.253,0.045],[0.203,0.316,0.056],[0.205,0.321,0.057],[0.236,0.371,0.066],[0.274,0.435,0.077],[0.301,0.482,0.085],[0.328,0.529,0.093],[0.358,0.581,0.102],[0.391,0.641,0.113],[0.394,0.646,0.113],[0.424,0.702,0.123],[0.473,0.794,0.139],[0.486,0.82,0.143],[0.523,0.891,0.155],[0.547,0.939,0.163],[0.781,1.425,0.244]],
    signals: [
      { partId: 'pixel', pointIndex: 4, layers: [1, 2, 3, 4], kind: 'track', explanationKey: 'signal.electron.pixel' },
      { partId: 'sct', pointIndex: 10, layers: [6, 7, 9, 10], kind: 'track', explanationKey: 'signal.electron.sct' },
      { partId: 'trt', pointIndex: 19, layers: [12, 13, 14, 16, 18, 19], kind: 'track', explanationKey: 'signal.electron.trt' },
      { partId: 'emb', pointIndex: 21, layers: [21], kind: 'emDeposit', explanationKey: 'signal.electron.emb' },
    ], via: ['sol'], viaKey: 'signal.electron.via', sourceIds: ['cern-detector', 'atlas-magnets'] },
  { siteId: 'ATLAS', demoId: 'photon', viewId: 'innerDetector', pose: [0.3,0.78,4.3,0.3,0.78,0], cut: { mode: 'z', z: 0.4 },
    pathM: [[0,0,0],[0.781,1.421,0.243]],
    signals: [
      { partId: 'emb', pointIndex: 1, layers: [1], kind: 'emDeposit', explanationKey: 'signal.photon.emb' },
    ], via: ['pixel', 'sct', 'trt', 'sol'], viaKey: 'signal.photon.via', sourceIds: ['cern-detector', 'cms-egamma'] },
  { siteId: 'ATLAS', demoId: 'muon', viewId: 'toroids', pose: [21,5.2,1.6,0,5.2,1.6], cut: { mode: 'x', x: 0 },
    pathM: [[0,0,0],[-0.002,0.033,0.011],[-0.004,0.052,0.017],[-0.007,0.09,0.03],[-0.009,0.123,0.041],[-0.024,0.303,0.1],[-0.029,0.364,0.121],[-0.036,0.44,0.146],[-0.043,0.516,0.171],[-0.046,0.549,0.182],[-0.054,0.62,0.205],[-0.06,0.681,0.226],[-0.067,0.747,0.248],[-0.075,0.818,0.271],[-0.091,0.95,0.315],[-0.1,1.025,0.34],[-0.108,1.091,0.362],[-0.614,4.87,1.62],[-0.653,5.167,1.718],[-0.825,6.449,2.123],[-0.896,6.981,2.281],[-0.961,7.468,2.421],[-1.097,8.487,2.698],[-1.212,9.342,2.914],[-1.218,9.39,2.926],[-1.408,10.813,3.266]],
    signals: [
      { partId: 'pixel', pointIndex: 4, layers: [1, 2, 3, 4], kind: 'track', explanationKey: 'signal.muon.pixel' },
      { partId: 'sct', pointIndex: 8, layers: [5, 6, 7, 8], kind: 'track', explanationKey: 'signal.muon.sct' },
      { partId: 'trt', pointIndex: 15, layers: [10, 11, 12, 13, 14, 15], kind: 'track', explanationKey: 'signal.muon.trt' },
      { partId: 'mdtb', pointIndex: 23, layers: [17, 20, 23], kind: 'muonStation', explanationKey: 'signal.muon.mdtb' },
    ], via: ['sol', 'emb', 'tileb', 'bt'], viaKey: 'signal.muon.via', sourceIds: ['cern-detector', 'atlas-magnets'] },
];
