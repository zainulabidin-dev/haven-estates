// Interactive layered architectural explorer (Three.js, lazy-loaded).
// Schematic massing model — labelled as such; real 3D assets/tours activate
// when uploaded. Drag to orbit, slider separates the layers (exploded view).
import React, { useEffect, useRef, useState } from 'react';
export default function Explorer3D() {
  const ref = useRef(); const [explode, setExplode] = useState(0.35);
  const state = useRef({ explode: 0.35 });
  state.current.explode = explode;
  useEffect(() => {
    let renderer, raf, cleanup = () => {};
    import('three').then(THREE => {
      const el = ref.current; if (!el) return;
      const scene = new THREE.Scene(); scene.background = new THREE.Color(0x151715);
      const camera = new THREE.PerspectiveCamera(42, el.clientWidth / 420, .1, 100); camera.position.set(9, 7, 11); camera.lookAt(0, 1.4, 0);
      renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(el.clientWidth, 420); el.appendChild(renderer.domElement);
      scene.add(new THREE.AmbientLight(0xfff2dd, 1.1));
      const sun = new THREE.DirectionalLight(0xffe3b3, 2.2); sun.position.set(6, 10, 4); scene.add(sun);
      const mat = (c, o = 1) => new THREE.MeshStandardMaterial({ color: c, transparent: o < 1, opacity: o, roughness: .55 });
      const group = new THREE.Group(); scene.add(group);
      const layers = [];
      const box = (w, h, d, x, y, z, c, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o)); m.position.set(x, y, z); group.add(m); return m; };
      const ground = box(11, .18, 8, 0, -.1, 0, 0x2c332a); layers.push({ m: ground, y: -.1, k: 0 });
      layers.push({ m: box(6.4, .3, 4.6, 0, .15, 0, 0xd8d2c8), y: .15, k: .4 });            // plinth
      layers.push({ m: box(6, 1.7, 4.2, 0, 1.15, 0, 0xf5f2ec), y: 1.15, k: 1 });          // ground floor
      layers.push({ m: box(5.2, 1.5, 3.8, -.3, 2.75, 0, 0xe9e2d2), y: 2.75, k: 2 });      // first floor
      layers.push({ m: box(3.4, 1.1, 3, -1, 4.05, 0, 0xb69a68, .92), y: 4.05, k: 3 });    // penthouse level
      const roof = box(6.8, .18, 5, 0, 4.85, 0, 0x20231f); layers.push({ m: roof, y: 4.85, k: 4 });
      for (let i = 0; i < 5; i++) box(.9, 1.1, .06, -2.2 + i * 1.1, 1.2, 2.13, 0x8fb6c9, .8); // glazing
      box(1.6, .5, 1.6, 3.4, .25, 2.2, 0x367b58); box(.18, 1.4, .18, 3.4, 1, 2.2, 0x5a4632); // tree
      let dragging = false, px = 0, rot = .5;
      const down = e => { dragging = true; px = e.clientX; }, up = () => dragging = false;
      const move = e => { if (dragging) { rot += (e.clientX - px) * .008; px = e.clientX; } };
      el.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointermove', move);
      const tick = () => { raf = requestAnimationFrame(tick); group.rotation.y = rot + Math.sin(Date.now() / 4000) * .04;
        for (const l of layers) l.m.position.y = l.y + state.current.explode * l.k * .85;
        renderer.render(scene, camera); };
      tick();
      cleanup = () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointermove', move); renderer.dispose(); el.innerHTML = ''; };
    }).catch(() => { if (ref.current) ref.current.innerHTML = '<p style="color:#CFC7B4;padding:24px">3D explorer unavailable in this browser — floor-plan schematic is on each property page.</p>'; });
    return () => cleanup();
  }, []);
  return <div>
    <div ref={ref} style={{ height: 420, borderRadius: 4, overflow: 'hidden', cursor: 'grab' }} aria-label="Interactive 3D architectural explorer" />
    <label style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 14, color: '#CFC7B4', fontSize: 13 }}>Exploded view
      <input type="range" min="0" max="1" step="0.01" value={explode} onChange={e => setExplode(+e.target.value)} style={{ flex: 1 }} />
      <span>Drag to orbit · schematic massing model</span></label>
  </div>;
}
