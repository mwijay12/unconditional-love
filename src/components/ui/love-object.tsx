import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** A small, purpose-made 3D heart; decorative and never required to use the page. */
export function LoveObject() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    camera.position.set(0, 0, 6);
    const shape = new THREE.Shape();
    shape.moveTo(0, -.83);
    shape.bezierCurveTo(-.22, -.62, -1.25, .05, -1.05, .62);
    shape.bezierCurveTo(-.89, 1.12, -.3, 1.05, 0, .67);
    shape.bezierCurveTo(.3, 1.05, .89, 1.12, 1.05, .62);
    shape.bezierCurveTo(1.25, .05, .22, -.62, 0, -.83);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .3, bevelEnabled: true, bevelThickness: .16, bevelSize: .15, bevelSegments: 5, curveSegments: 32 });
    geometry.center();
    const material = new THREE.MeshPhysicalMaterial({ color: 0xc82f36, roughness: .22, metalness: .25, clearcoat: 1, clearcoatRoughness: .12 });
    const heart = new THREE.Mesh(geometry, material); scene.add(heart);
    scene.add(new THREE.AmbientLight(0xffffff, 2));
    const key = new THREE.DirectionalLight(0xffffff, 3.5); key.position.set(-3, 5, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffb980, 2); rim.position.set(4, -1, -2); scene.add(rim);
    let visible = true, raf = 0, pointer = 0;
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); io.observe(el);
    const onPointer = (e: PointerEvent) => { pointer = (e.clientX / window.innerWidth - .5) * .5; };
    window.addEventListener('pointermove', onPointer, { passive: true });
    const tick = (t: number) => { raf = requestAnimationFrame(tick); if (!visible || document.hidden) return; heart.rotation.y += (Math.sin(t * .00055) * .35 + pointer - heart.rotation.y) * .035; heart.rotation.z = Math.sin(t * .0007) * .08 - .12; heart.position.y = Math.sin(t * .001) * .08; renderer.render(scene, camera); };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); observer.disconnect(); window.removeEventListener('pointermove', onPointer); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, []);
  return <canvas className="love-object" ref={canvas} aria-hidden="true" />;
}
