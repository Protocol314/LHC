// The three example particles of LHCb. The points were taken once from a curve in a simplified field and checked against the parts of the model. Fields are described in shared/js/lessons/model.js
export const lessons = [
  { siteId: 'LHCb', demoId: 'electron', viewId: 'magnetAndTrackers', pose: [-0.5,20,-0.6,0.2,-0.3,4.9], cut: { mode: 'wedge', a: 0, w: 180, z0: -1 },
    pathM: [[0,0,0],[0.006,-0.002,0.05],[0.009,-0.003,0.074],[0.012,-0.005,0.099],[0.015,-0.006,0.124],[0.018,-0.007,0.149],[0.021,-0.008,0.174],[0.024,-0.009,0.198],[0.027,-0.01,0.223],[0.03,-0.011,0.248],[0.033,-0.013,0.273],[0.277,-0.106,2.311],[0.285,-0.109,2.375],[0.312,-0.12,2.599],[0.318,-0.122,2.653],[0.418,-0.162,3.532],[0.52,-0.212,4.611],[0.598,-0.261,5.692],[0.645,-0.302,6.585],[0.676,-0.343,7.478],[0.685,-0.363,7.917],[0.698,-0.394,8.597],[0.712,-0.427,9.311],[0.775,-0.579,12.632]],
    signals: [
      { partId: 'velo', pointIndex: 10, layers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], kind: 'track', explanationKey: 'signal.electron.velo' },
      { partId: 'ut', pointIndex: 14, layers: [11, 12, 13, 14], kind: 'track', explanationKey: 'signal.electron.ut' },
      { partId: 'scifi', pointIndex: 22, layers: [20, 21, 22], kind: 'track', explanationKey: 'signal.electron.scifi' },
      { partId: 'ecal', pointIndex: 23, layers: [23], kind: 'emDeposit', explanationKey: 'signal.electron.ecal' },
    ], via: ['rich1', 'dip', 'rich2'], viaKey: 'signal.electron.via', sourceIds: ['cern-detector', 'lhcb-rich'] },
  { siteId: 'LHCb', demoId: 'photon', viewId: 'magnetAndTrackers', pose: [-0.5,20,-0.6,0.2,-0.3,4.9], cut: { mode: 'wedge', a: 0, w: 180, z0: -1 },
    pathM: [[0,0,0],[1.516,-0.581,12.631]],
    signals: [
      { partId: 'ecal', pointIndex: 1, layers: [1], kind: 'emDeposit', explanationKey: 'signal.photon.ecal' },
    ], via: ['velo', 'rich1', 'ut', 'dip', 'scifi', 'rich2'], viaKey: 'signal.photon.via', sourceIds: ['cern-detector', 'cms-egamma'] },
  { siteId: 'LHCb', demoId: 'muon', viewId: 'calorimetersAndMuons', pose: [-0.5,29,1.8,0.2,-0.3,7.9], cut: { mode: 'wedge', a: 0, w: 180, z0: -1 },
    pathM: [[0,0,0],[0.007,-0.002,0.049],[0.01,-0.003,0.074],[0.014,-0.004,0.099],[0.017,-0.005,0.124],[0.021,-0.006,0.148],[0.024,-0.007,0.173],[0.028,-0.008,0.198],[0.031,-0.008,0.223],[0.035,-0.009,0.247],[0.325,-0.088,2.321],[0.333,-0.09,2.375],[0.364,-0.099,2.598],[0.371,-0.101,2.652],[0.527,-0.145,3.826],[0.674,-0.195,5.137],[0.794,-0.244,6.446],[0.884,-0.293,7.731],[0.896,-0.301,7.946],[0.935,-0.326,8.599],[0.975,-0.351,9.283],[1.316,-0.57,15.094],[1.387,-0.616,16.296],[1.457,-0.661,17.493],[1.532,-0.709,18.76],[1.587,-0.744,19.702]],
    signals: [
      { partId: 'velo', pointIndex: 9, layers: [1, 2, 3, 4, 5, 6, 7, 8, 9], kind: 'track', explanationKey: 'signal.muon.velo' },
      { partId: 'ut', pointIndex: 13, layers: [10, 11, 12, 13], kind: 'track', explanationKey: 'signal.muon.ut' },
      { partId: 'scifi', pointIndex: 20, layers: [18, 19, 20], kind: 'track', explanationKey: 'signal.muon.scifi' },
      { partId: 'muon', pointIndex: 24, layers: [21, 22, 23, 24], kind: 'muonStation', explanationKey: 'signal.muon.muon' },
    ], via: ['rich1', 'dip', 'rich2', 'ecal', 'hcal', 'mfil'], viaKey: 'signal.muon.via', sourceIds: ['cern-detector', 'lhcb-cern', 'lhcb-rich'] },
];
