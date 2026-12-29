// The three example particles of CMS. The points were taken once from a curve in a simplified field and checked against the parts of the model. Fields are described in shared/js/lessons/model.js
export const lessons = [
  { siteId: 'CMS', demoId: 'electron', viewId: 'tracker', pose: [0.3,0.62,3.7,0.3,0.62,0], cut: { mode: 'z', z: 0.35 },
    pathM: [[0,0,0],[0.015,0.02,0.003],[0.039,0.051,0.008],[0.054,0.071,0.011],[0.066,0.087,0.013],[0.095,0.127,0.019],[0.104,0.139,0.021],[0.141,0.192,0.029],[0.156,0.212,0.032],[0.158,0.216,0.032],[0.189,0.262,0.039],[0.203,0.282,0.042],[0.208,0.29,0.043],[0.23,0.324,0.048],[0.248,0.353,0.052],[0.251,0.357,0.052],[0.275,0.395,0.058],[0.29,0.421,0.061],[0.295,0.429,0.063],[0.331,0.489,0.071],[0.338,0.502,0.073],[0.38,0.575,0.083],[0.387,0.588,0.085],[0.422,0.654,0.094],[0.429,0.667,0.095],[0.461,0.729,0.104],[0.47,0.747,0.106],[0.5,0.809,0.114],[0.513,0.836,0.118],[0.535,0.886,0.124],[0.546,0.909,0.127],[0.571,0.968,0.135],[0.604,1.046,0.145],[0.635,1.124,0.155],[0.664,1.203,0.166]],
    signals: [
      { partId: 'pixel', pointIndex: 5, layers: [1, 2, 4, 5], kind: 'track', explanationKey: 'signal.electron.pixel' },
      { partId: 'tib', pointIndex: 17, layers: [7, 9, 10, 12, 13, 14, 16, 17], kind: 'track', explanationKey: 'signal.electron.tib' },
      { partId: 'tob', pointIndex: 30, layers: [19, 22, 24, 26, 28, 30], kind: 'track', explanationKey: 'signal.electron.tob' },
      { partId: 'eb', pointIndex: 34, layers: [34], kind: 'emDeposit', explanationKey: 'signal.electron.eb' },
    ], via: ['sol'], viaKey: 'signal.electron.via', sourceIds: ['cern-detector', 'cms-egamma'] },
  { siteId: 'CMS', demoId: 'photon', viewId: 'tracker', pose: [0.3,0.62,3.7,0.3,0.62,0], cut: { mode: 'z', z: 0.35 },
    pathM: [[0,0,0],[0.664,1.198,0.164]],
    signals: [
      { partId: 'eb', pointIndex: 1, layers: [1], kind: 'emDeposit', explanationKey: 'signal.photon.eb' },
    ], via: ['pixel', 'tib', 'tob'], viaKey: 'signal.photon.via', sourceIds: ['cern-detector', 'cms-egamma'] },
  { siteId: 'CMS', demoId: 'muon', viewId: 'beamView', pose: [1.2,3.7,18,1.2,3.7,0], cut: { mode: 'z', z: 0.6 },
    pathM: [[0,0,0],[0.014,0.02,0.001],[0.037,0.053,0.004],[0.063,0.09,0.006],[0.091,0.132,0.009],[0.135,0.198,0.013],[0.152,0.223,0.015],[0.182,0.269,0.018],[0.201,0.298,0.02],[0.223,0.331,0.022],[0.239,0.357,0.024],[0.266,0.399,0.026],[0.284,0.428,0.028],[0.306,0.462,0.03],[0.324,0.492,0.032],[0.384,0.59,0.039],[0.43,0.667,0.044],[0.476,0.744,0.049],[0.523,0.827,0.054],[0.565,0.901,0.058],[0.584,0.935,0.061],[0.84,1.427,0.091],[1.067,1.927,0.121],[1.202,2.26,0.141],[1.325,2.598,0.161],[1.757,3.922,0.238],[1.913,4.396,0.265],[2.02,4.708,0.283],[2.182,5.154,0.309],[2.354,5.596,0.335],[2.391,5.688,0.341],[2.535,6.034,0.361],[2.875,6.801,0.407],[3.027,7.138,0.428]],
    signals: [
      { partId: 'pixel', pointIndex: 4, layers: [1, 2, 3, 4], kind: 'track', explanationKey: 'signal.muon.pixel' },
      { partId: 'tib', pointIndex: 12, layers: [5, 6, 7, 8, 9, 10, 11, 12], kind: 'track', explanationKey: 'signal.muon.tib' },
      { partId: 'tob', pointIndex: 19, layers: [14, 15, 16, 17, 18, 19], kind: 'track', explanationKey: 'signal.muon.tob' },
      { partId: 'dt', pointIndex: 32, layers: [25, 27, 30, 32], kind: 'muonStation', explanationKey: 'signal.muon.dt' },
    ], via: ['eb', 'hb', 'sol', 'yb'], viaKey: 'signal.muon.via', sourceIds: ['cern-detector', 'cms-jinst'] },
];
