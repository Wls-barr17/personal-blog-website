import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/utils';

/**
 * Full-page animated background: drifting particles that link into a constellation
 * near each other and bend toward the pointer. Theme-aware, pauses when the tab is hidden,
 * and renders one still frame when the user prefers reduced motion.
 */
export default function Background() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!; const ctx = c.getContext('2d')!;
    let w = 0, h = 0, dpr = 1, raf = 0, running = true;
    const pointer = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number; hue: number };
    let ps: P[] = [];

    const color = () => {
      const s = getComputedStyle(document.documentElement);
      return { a: s.getPropertyValue('--particle-a').trim() || '96,165,250', b: s.getPropertyValue('--particle-b').trim() || '167,139,250' };
    };
    let palette = color();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 16000));
      ps = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
        r: Math.random() * 1.4 + .4, hue: Math.random(),
      }));
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const link = 120, link2 = link * link;
      for (const p of ps) {
        const dx = pointer.x - p.x, dy = pointer.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 32000) { p.vx += dx * 0.00004; p.vy += dy * 0.00004; }
        p.vx *= .995; p.vy *= .995;
        p.x += p.vx + Math.sin(p.y * .004) * .05; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
      }
      for (let i = 0; i < ps.length; i++) {
        const a = ps[i];
        for (let j = i + 1; j < ps.length; j++) {
          const b = ps[j]; const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < link2) {
            ctx.strokeStyle = `rgba(${a.hue > .5 ? palette.a : palette.b},${(1 - d2 / link2) * .16})`;
            ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const pd = Math.hypot(pointer.x - a.x, pointer.y - a.y);
        if (pd < 170) {
          ctx.strokeStyle = `rgba(${palette.a},${(1 - pd / 170) * .3})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
        ctx.fillStyle = `rgba(${a.hue > .5 ? palette.a : palette.b},.7)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const leave = () => { pointer.x = pointer.y = -9999; };
    const vis = () => { running = !document.hidden && !prefersReducedMotion(); cancelAnimationFrame(raf); if (running) raf = requestAnimationFrame(frame); };
    const themeObserver = new MutationObserver(() => { palette = color(); if (!running) frame(); });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    resize();
    running = !prefersReducedMotion();
    frame();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', vis);
    return () => {
      running = false; cancelAnimationFrame(raf); themeObserver.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', vis);
    };
  }, []);

  return (
    <div className="bg-layer" aria-hidden="true">
      <div className="aurora"><i /><i /><i /></div>
      <div className="bg-grid" />
      <canvas ref={canvas} className="bg-canvas" />
      <div className="grain" />
    </div>
  );
}
