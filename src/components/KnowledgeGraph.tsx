import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../lib/utils';
import { KIND_COLORS, type GraphNode } from '../lib/kinds';


function dotTexture() {
  const s = 64; const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d')!; const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.25, 'rgba(255,255,255,.9)'); grad.addColorStop(.5, 'rgba(255,255,255,.25)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** A rotating 3D sphere where every published item is a node; nodes sharing tags are linked. */
export default function KnowledgeGraph({ nodes, onSelect }: { nodes: GraphNode[]; onSelect: (href: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ node: GraphNode; x: number; y: number } | null>(null);
  const selectRef = useRef(onSelect); selectRef.current = onSelect;

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, .1, 100); camera.position.z = 6.2;
    const group = new THREE.Group(); scene.add(group);
    const tex = dotTexture();

    // Real content nodes + quiet "dust" so a young notebook still looks like a sphere.
    const dust = Math.max(0, 90 - nodes.length);
    const total = nodes.length + dust;
    const positions = new Float32Array(total * 3), colors = new Float32Array(total * 3), sizes: number[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const order = Array.from({ length: total }, (_, i) => i).sort(() => Math.random() - .5);
    for (let k = 0; k < total; k++) {
      const i = order[k];
      const y = 1 - (i / (total - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = golden * i;
      const R = 2 + (k < nodes.length ? 0 : (Math.random() - .5) * .35);
      positions.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], k * 3);
      const col = new THREE.Color(k < nodes.length ? KIND_COLORS[nodes[k].kind] || '#93c5fd' : '#64748b');
      colors.set([col.r, col.g, col.b], k * 3); sizes.push(k < nodes.length ? 1 : .45);
    }

    const realGeo = new THREE.BufferGeometry();
    realGeo.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, nodes.length * 3), 3));
    realGeo.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, nodes.length * 3), 3));
    const realMat = new THREE.PointsMaterial({ size: .2, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const real = new THREE.Points(realGeo, realMat); group.add(real);

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions.slice(nodes.length * 3), 3));
    const dustMat = new THREE.PointsMaterial({ size: .07, map: tex, color: '#94a3b8', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Points(dustGeo, dustMat));

    // Edges: shared tags between content nodes, plus nearest neighbours for structure.
    const P = (k: number) => new THREE.Vector3(positions[k * 3], positions[k * 3 + 1], positions[k * 3 + 2]);
    const seg: number[] = []; const segCol: number[] = [];
    const push = (a: number, b: number, strong: boolean) => {
      const pa = P(a), pb = P(b); seg.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      const ca = new THREE.Color(colors[a * 3], colors[a * 3 + 1], colors[a * 3 + 2]).multiplyScalar(strong ? .9 : .35);
      const cb = new THREE.Color(colors[b * 3], colors[b * 3 + 1], colors[b * 3 + 2]).multiplyScalar(strong ? .9 : .35);
      segCol.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b);
    };
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++)
      if (nodes[a].tags.some(t => nodes[b].tags.includes(t))) push(a, b, true);
    for (let a = 0; a < total; a++) {
      const pa = P(a); let best = -1, bd = Infinity;
      for (let b = 0; b < total; b++) { if (b === a) continue; const d = pa.distanceToSquared(P(b)); if (d < bd) { bd = d; best = b; } }
      if (best > a || Math.random() < .3) push(a, best, false);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(segCol, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.55, 2), new THREE.MeshBasicMaterial({ color: '#6366f1', wireframe: true, transparent: true, opacity: .06 }));
    group.add(shell);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 32), new THREE.MeshBasicMaterial({ color: '#3b82f6', transparent: true, opacity: .07, blending: THREE.AdditiveBlending }));
    scene.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.95, .006, 8, 160), new THREE.MeshBasicMaterial({ color: '#a78bfa', transparent: true, opacity: .45 }));
    ring.rotation.x = Math.PI / 2.4; scene.add(ring);

    const highlight = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    highlight.scale.setScalar(0); group.add(highlight);

    // Interaction
    const ray = new THREE.Raycaster(); ray.params.Points = { threshold: .14 };
    const mouse = new THREE.Vector2(9, 9);
    let dragging = false, lastX = 0, lastY = 0, velX = 0, velY = 0, moved = 0, hovered = -1;
    const reduced = prefersReducedMotion();
    const rect = () => el.getBoundingClientRect();

    const onDown = (e: PointerEvent) => { dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      const r = rect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY; moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * .005; velX = dy * .005; lastX = e.clientX; lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false; el.releasePointerCapture?.(e.pointerId);
      if (moved < 6 && hovered >= 0) selectRef.current(nodes[hovered].href);
    };
    const onLeave = () => { mouse.set(9, 9); };
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp); el.addEventListener('pointerleave', onLeave);

    const resize = () => { const { width, height } = rect(); renderer.setSize(width, height, false); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) loop(); });
    io.observe(el);

    let raf = 0; const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    function loop() {
      cancelAnimationFrame(raf);
      if (!visible) return;
      const t = clock.getElapsedTime();
      if (!dragging) { velY += ((reduced ? 0 : .0016) - velY) * .03; velX *= .94; }
      group.rotation.y += velY; group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + velX, -.8, .8);
      ring.rotation.z = t * .1; core.scale.setScalar(1 + Math.sin(t * 1.6) * .06);
      shell.rotation.y = -t * .03;

      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObject(real)[0];
      const idx = hit?.index ?? -1;
      if (idx !== hovered) {
        hovered = idx; el.style.cursor = idx >= 0 ? 'pointer' : 'grab';
        if (idx < 0) setHover(null);
      }
      if (hovered >= 0) {
        tmp.set(positions[hovered * 3], positions[hovered * 3 + 1], positions[hovered * 3 + 2]);
        highlight.position.copy(tmp); highlight.material.color.set(KIND_COLORS[nodes[hovered].kind] || '#fff');
        highlight.scale.setScalar(.55 + Math.sin(t * 6) * .05);
        tmp.applyMatrix4(group.matrixWorld).project(camera);
        const r = rect();
        setHover({ node: nodes[hovered], x: (tmp.x * .5 + .5) * r.width, y: (-tmp.y * .5 + .5) * r.height });
      } else highlight.scale.setScalar(0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointerleave', onLeave);
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(mat => mat?.dispose()); });
      tex.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [nodes]);

  return (
    <div className="graph-host" ref={host} role="img" aria-label="Interactive 3D map of everything published in the notebook. Drag to rotate, click a node to open it.">
      {hover && (
        <div className="graph-tip" style={{ transform: `translate(${hover.x}px, ${hover.y}px)` }}>
          <i style={{ background: KIND_COLORS[hover.node.kind] }} />
          <small>{hover.node.kind}</small>
          <b>{hover.node.label}</b>
        </div>
      )}
    </div>
  );
}
