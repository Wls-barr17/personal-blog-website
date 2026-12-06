import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/utils';

/**
 * The notebook's mascot: an ink-drawn robot reading the morning paper.
 * Its pupils follow the pointer; it floats, blinks and its antenna pulses (CSS).
 */
export default function Robot({ className = '' }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = svg.current; if (!el) return;
    const pupils = el.querySelectorAll<SVGGElement>('.pupil');
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width * .5, cy = r.top + r.height * .36;
        const dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 400) * 6;
        pupils.forEach(p => p.setAttribute('transform', `translate(${(dx / d) * k} ${(dy / d) * k})`));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <svg ref={svg} className={`robot ${className}`} viewBox="0 0 420 460" role="img" aria-label="A friendly robot reading the newspaper">
      <defs>
        <linearGradient id="rb-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--robot-a)" /><stop offset="1" stopColor="var(--robot-b)" />
        </linearGradient>
        <pattern id="rb-lines" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="var(--ink)" strokeWidth=".6" opacity=".18" /></pattern>
      </defs>

      {/* shadow */}
      <ellipse className="rb-shadow" cx="210" cy="438" rx="104" ry="12" fill="var(--ink)" opacity=".12" />

      <g className="rb-float">
        {/* antenna */}
        <path d="M210 70V40" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
        <circle className="rb-bulb" cx="210" cy="32" r="10" fill="var(--kicker)" stroke="var(--ink)" strokeWidth="3" />
        <circle className="rb-ring" cx="210" cy="32" r="10" fill="none" stroke="var(--kicker)" strokeWidth="2" />

        {/* head */}
        <rect x="118" y="70" width="184" height="138" rx="34" fill="url(#rb-body)" stroke="var(--ink)" strokeWidth="4" />
        <rect x="118" y="70" width="184" height="138" rx="34" fill="url(#rb-lines)" />
        <rect x="104" y="118" width="16" height="42" rx="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" />
        <rect x="300" y="118" width="16" height="42" rx="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" />
        {/* face screen */}
        <rect x="142" y="96" width="136" height="88" rx="22" fill="var(--screen)" stroke="var(--ink)" strokeWidth="3.5" />
        <g className="rb-eyes">
          <g><circle cx="180" cy="136" r="15" fill="#fff" /><g className="pupil"><circle cx="180" cy="136" r="7" fill="#111" /><circle cx="183" cy="133" r="2.2" fill="#fff" /></g></g>
          <g><circle cx="240" cy="136" r="15" fill="#fff" /><g className="pupil"><circle cx="240" cy="136" r="7" fill="#111" /><circle cx="243" cy="133" r="2.2" fill="#fff" /></g></g>
        </g>
        <path d="M194 164q16 12 32 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="160" cy="162" r="6" fill="var(--kicker)" opacity=".45" />
        <circle cx="260" cy="162" r="6" fill="var(--kicker)" opacity=".45" />

        {/* neck + body */}
        <rect x="192" y="206" width="36" height="18" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" />
        <rect x="132" y="222" width="156" height="150" rx="30" fill="url(#rb-body)" stroke="var(--ink)" strokeWidth="4" />
        <rect x="132" y="222" width="156" height="150" rx="30" fill="url(#rb-lines)" />
        <circle className="rb-heart" cx="210" cy="256" r="9" fill="var(--kicker)" stroke="var(--ink)" strokeWidth="3" />

        {/* legs */}
        <path d="M176 370v34M244 370v34" stroke="var(--ink)" strokeWidth="14" strokeLinecap="round" />
        <path d="M160 412h34M228 412h34" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round" />

        {/* newspaper held in front */}
        <g className="rb-paper">
          <path d="M100 262l118 -12 6 104 -118 14z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M218 250l104 10 -4 106 -94 -12z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M116 276l86 -9" stroke="var(--paper-ink)" strokeWidth="7" strokeLinecap="round" />
          <path d="M118 296l40 -4M119 308l40 -4M120 320l40 -4M121 332l40 -4" stroke="var(--paper-ink)" strokeWidth="2.4" opacity=".55" strokeLinecap="round" />
          <rect x="166" y="286" width="38" height="40" transform="rotate(-5 185 306)" fill="var(--kicker)" opacity=".75" />
          <path d="M234 268l72 7M233 286l72 7M232 300l72 7M231 314l72 7M230 328l50 5" stroke="var(--paper-ink)" strokeWidth="2.4" opacity=".55" strokeLinecap="round" />
          {/* hands */}
          <circle cx="104" cy="300" r="15" fill="url(#rb-body)" stroke="var(--ink)" strokeWidth="3.5" />
          <circle cx="318" cy="300" r="15" fill="url(#rb-body)" stroke="var(--ink)" strokeWidth="3.5" />
        </g>
      </g>

      {/* floating bits */}
      <g className="rb-bit b1"><rect x="20" y="96" width="64" height="26" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" /><text x="52" y="114" textAnchor="middle" className="rb-label">TIL</text></g>
      <g className="rb-bit b2"><rect x="330" y="60" width="78" height="26" rx="4" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" /><text x="369" y="78" textAnchor="middle" className="rb-label">PAPER</text></g>
      <g className="rb-bit b3"><rect x="336" y="206" width="78" height="26" rx="4" fill="var(--ink)" /><text x="375" y="224" textAnchor="middle" className="rb-label inv">SHIPPED</text></g>
      <g className="rb-bit b4"><path d="M38 228l10 -20 10 20 -10 -6z" fill="var(--kicker)" stroke="var(--ink)" strokeWidth="2" /></g>
      <text className="rb-spark s1" x="62" y="330">✳</text>
      <text className="rb-spark s2" x="368" y="330">✦</text>
    </svg>
  );
}
