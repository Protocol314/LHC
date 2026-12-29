/* Draws every bunch slot with the real shader function of js/lines.js and compares it with the arrays of js/physics/fill.js.
   Run in the console of the main page:  await (await import('./tests/browser/gpu-slots.js')).default() */
export default async function () {
  const { THREE, renderer } = window.LHC, { line, strip, slotTexture, density } = await import('../../js/lines.js'), { slotsAt } = await import('../../js/physics/fill.js'), { SLOT, SLOTS, FACTORS, COLS, ROWS, groups, count } = await import('../../js/physics/slots.js');
  const sample = line(strip([{ x: 0, y: 0, z: 0, s: 0, hx: 1, hz: 0 }, { x: 0, y: 0, z: 1, s: 1, hx: 1, hz: 0 }]), { color: 0, width: 7 }).material;
  const text = sample.fragmentShader.replace(/varying float vS, vA, vD;/, 'float vS, vA = 0., vD = 0.; uniform int level; uniform float per;').replace(/void main\(\)[\s\S]*$/, `void main(){ float n = floor(gl_FragCoord.x)+66.*floor(gl_FragCoord.y); if (n >= ${SLOTS}./float(F[level])) { gl_FragColor = vec4(0.); return; } vS = way1*(phase+n*per*SLOT); gl_FragColor = vec4(dot_(level, SLOT*per/40.)); }`);
  const u = { ...sample.uniforms, mask: { value: null }, way1: { value: 1 }, phase: { value: 0 }, width: { value: 7 }, level: { value: 0 }, per: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: text, blending: THREE.NoBlending, depthTest: false }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.frustumCulled = false;
  const target = new THREE.WebGLRenderTarget(COLS, ROWS), scene = new THREE.Scene(), cam = new THREE.Camera(), px = new Uint8Array(4*COLS*ROWS), out = { compared: 0, wrong: 0, full: [] }; scene.add(mesh);
  for (const [i, t] of [[0, 0], [0, .5], [2, 0], [3, .4]]) slotsAt(i, t).slots.forEach((slots, b) => {
    u.mask.value = slotTexture(slots).value; u.way1.value = b ? -1 : 1;
    for (const phase of [0, 9123.4]) FACTORS.forEach((f, l) => {
      u.phase.value = phase; u.level.value = l; u.per.value = f; const old = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, COLS, ROWS, px); renderer.setRenderTarget(old);
      const g = groups(slots, f); let lit = 0; g.forEach((n, k) => { const on = px[4*k] > 0; lit += on; out.compared++; if (on !== n > 0) out.wrong++; }); if (i === 2 && f === 1) out.full.push(lit); if (i === 0 && !t && lit) out.wrong++;
    }); u.mask.value.dispose();
  });
  target.dispose(); m.dispose(); mesh.geometry.dispose(); return out;
}
