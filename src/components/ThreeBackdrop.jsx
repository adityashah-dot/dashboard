import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight Three.js wireframe + glowing particle wave backdrop.
 * Automatically pauses when tab is hidden and cleans up WebGL resources on unmount.
 */
export function ThreeBackdrop({
  className = '',
  primaryColor = '#22d3ee',
  secondaryColor = '#6366f1',
  opacity = 0.55,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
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

    const width = el.clientWidth || 800;
    const height = el.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 8.5);
    camera.lookAt(0, 0, 0);

    // Subtle wireframe wave plane
    const planeGeo = new THREE.PlaneGeometry(18, 12, 34, 22);
    planeGeo.rotateX(-Math.PI / 2.3);
    const pos = planeGeo.attributes.position;
    const baseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) baseY[i] = pos.getY(i);

    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(secondaryColor),
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const waveMesh = new THREE.Mesh(planeGeo, wireMat);
    scene.add(waveMesh);

    // Glowing cyan particle points on wave vertices
    const ptsMat = new THREE.PointsMaterial({
      color: new THREE.Color(primaryColor),
      size: 0.085,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(planeGeo, ptsMat);
    scene.add(particles);

    let rafId = 0;
    let time = 0;

    const renderFrame = () => {
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wave = Math.sin(x * 0.55 + time) * 0.45 + Math.cos(z * 0.6 + time * 0.8) * 0.32;
        pos.setY(i, baseY[i] + wave);
      }
      pos.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const animate = () => {
      if (!document.hidden) {
        time += 0.015;
        renderFrame();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(animate);
      }
    };

    renderFrame();
    if (!prefersReduced) animate();

    const handleResize = () => {
      if (!el) return;
      const w = el.clientWidth || 800;
      const h = el.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      planeGeo.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [primaryColor, secondaryColor]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
}
