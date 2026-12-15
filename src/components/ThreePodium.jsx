import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { formatShortINR } from '../data/incentive';
import { MiniProgressRing } from './Charts';

/**
 * Interactive Three.js 3D Podium (#2 Cyan · #1 Gold · #3 Magenta)
 * Renders real glowing 3D pedestals in WebGL behind crisp 2D HTML metric overlays.
 */
export function ThreePodium({ top3 }) {
  const canvasWrapRef = useRef(null);

  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }

    const width = el.clientWidth || 900;
    const height = el.clientHeight || 220;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 9.2);
    camera.lookAt(0, 0.4, 0);

    const ambient = new THREE.AmbientLight('#94a3b8', 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.4);
    keyLight.position.set(4, 8, 6);
    scene.add(keyLight);

    const group = new THREE.Group();
    scene.add(group);

    // Pedestal specs: #2 Left (Cyan), #1 Center (Gold), #3 Right (Magenta)
    const specs = [
      { x: -2.8, h: 1.45, color: '#22d3ee' },
      { x: 0, h: 2.05, color: '#facc15' },
      { x: 2.8, h: 1.2, color: '#f43f9e' },
    ];

    const disposables = [];
    for (const s of specs) {
      const geo = new THREE.BoxGeometry(2.1, s.h, 1.3);
      const mat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        metalness: 0.65,
        roughness: 0.25,
        emissive: new THREE.Color(s.color),
        emissiveIntensity: 0.12,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(s.x, s.h / 2 - 0.6, 0);
      group.add(mesh);

      const edges = new THREE.EdgesGeometry(geo);
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(s.color),
        transparent: true,
        opacity: 0.85,
      });
      const wire = new THREE.LineSegments(edges, lineMat);
      wire.position.copy(mesh.position);
      group.add(wire);

      disposables.push(geo, mat, edges, lineMat);
    }

    let mouseX = 0;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.28;
    };
    window.addEventListener('mousemove', onMove);

    let rafId = 0;
    let t = 0;
    const animate = () => {
      if (!document.hidden) {
        t += 0.015;
        group.rotation.y += (mouseX + Math.sin(t) * 0.04 - group.rotation.y) * 0.06;
        renderer.render(scene, camera);
      }
      if (!prefersReduced) rafId = requestAnimationFrame(animate);
    };

    renderer.render(scene, camera);
    if (!prefersReduced) animate();

    const handleResize = () => {
      if (!el) return;
      const w = el.clientWidth || 900;
      const h = el.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  const slots = [
    top3[1]
      ? {
          rank: 2,
          p: top3[1],
          color: '#22D3EE',
          border: 'rgba(34, 211, 238, 0.45)',
          glow: '0 0 28px rgba(34, 211, 238, 0.16)',
          textGlow: '0 0 18px rgba(34, 211, 238, 0.75)',
          heightClass: 'md:py-6',
          numClass: 'text-[44px]',
        }
      : null,
    top3[0]
      ? {
          rank: 1,
          p: top3[0],
          color: '#FACC15',
          border: 'rgba(250, 204, 21, 0.6)',
          glow: '0 0 36px rgba(250, 204, 21, 0.2)',
          textGlow: '0 0 22px rgba(250, 204, 21, 0.8)',
          heightClass: 'md:py-9',
          numClass: 'text-[58px]',
        }
      : null,
    top3[2]
      ? {
          rank: 3,
          p: top3[2],
          color: '#F43F9E',
          border: 'rgba(244, 63, 158, 0.45)',
          glow: '0 0 28px rgba(244, 63, 158, 0.16)',
          textGlow: '0 0 18px rgba(244, 63, 158, 0.75)',
          heightClass: 'md:py-5',
          numClass: 'text-[42px]',
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="relative rounded-2xl border border-slate-800/80 bg-[#060B18]/95 p-5 overflow-hidden">
      {/* 3D WebGL Pedestals Layer — clearly visible through frosted glass cards */}
      <div
        ref={canvasWrapRef}
        className="hidden md:block absolute inset-x-0 bottom-0 h-[250px] opacity-90 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {slots.map(({ rank, p, color, border, glow, textGlow, heightClass, numClass }) => (
          <div
            key={p.name}
            className="rounded-2xl overflow-hidden text-center flex flex-col justify-between border backdrop-blur-[4px] transition-transform duration-200 hover:-translate-y-1"
            style={{
              background: 'linear-gradient(180deg, rgba(15,23,42,0.52) 0%, rgba(7,11,22,0.62) 100%)',
              borderColor: border,
              boxShadow: glow,
            }}
          >
            <div className="px-5 pt-6 pb-4 flex flex-col items-center">
              <div
                className="relative mb-3"
                style={{ filter: `drop-shadow(0 0 7px ${color}88)` }}
              >
                <MiniProgressRing
                  pct={p.admPct}
                  size={rank === 1 ? 82 : 68}
                  stroke={6}
                  color={color}
                  track="#1E293B"
                />
                <span className="absolute inset-0 flex items-center justify-center text-[16px] font-extrabold text-white">
                  {p.initials}
                </span>
              </div>
              <div className="text-[16px] font-bold text-white">{p.name}</div>
              <div className="text-[12px] text-slate-400 tabular-nums mt-0.5">
                {p.admissions}/{p.admTarget} adm · {formatShortINR(p.totalFee)} ·{' '}
                <span className="font-semibold text-white">{p.admPct}%</span>
              </div>
            </div>
            <div
              className={`border-t border-white/10 bg-[#060B18]/45 flex items-center justify-center font-extrabold tabular-nums leading-none py-4 ${heightClass} ${numClass}`}
              style={{ color, textShadow: textGlow }}
            >
              {rank}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
