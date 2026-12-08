import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Three.js Fibonacci particle sphere with depth-attenuated brand tones
 * and subtle mouse-responsive orientation. Pauses when off-screen.
 */
export default function HeroSphere() {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.z = 6.2;

    const isMobile = container.clientWidth < 700;
    const count = isMobile ? 520 : 1050;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const scales = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const brandYellow = new THREE.Color('#F2EA1A');
    const brandOrange = new THREE.Color('#E75F2A');
    const brandIvory = new THREE.Color('#EAEADC');

    for (let i = 0; i < count; i += 1) {
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;

      const x = Math.cos(theta) * Math.sin(phi);
      const y = Math.sin(theta) * Math.sin(phi);
      const z = Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      phases[i] = y * 5.0 + theta * 0.25;
      scales[i] = 0.75 + (i % 5) * 0.14;

      const c = i % 11 === 0 ? brandOrange : i % 7 === 0 ? brandIvory : brandYellow;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uRadius: { value: isMobile ? 1.55 : 2.15 },
      },
      vertexShader: `
        attribute float aPhase;
        attribute float aScale;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uRadius;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          float pulse = 0.5 + 0.5 * sin(uTime * 1.4 + aPhase);
          vec3 pos = position * (uRadius + pulse * 0.045);
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float depthNorm = clamp((mvPosition.z + 7.5) / 3.5, 0.15, 1.0);
          vAlpha = depthNorm * (0.45 + 0.55 * pulse);
          gl_PointSize = (6.0 * aScale * uPixelRatio) * (4.5 / -mvPosition.z);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.12, dist);
          gl_FragColor = vec4(vColor, vAlpha * soft);
        }
      `,
    });

    const sphereGroup = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    sphereGroup.add(points);
    scene.add(sphereGroup);

    const updateSpherePlacement = (width, height) => {
      const mobile = width < 700;
      camera.aspect = Math.max(width, 1) / Math.max(height, 1);
      camera.updateProjectionMatrix();
      material.uniforms.uRadius.value = mobile ? 1.5 : 2.05;
      sphereGroup.position.set(mobile ? 0 : 1.45, mobile ? 0.72 : 0.15, 0);
    };

    updateSpherePlacement(container.clientWidth, container.clientHeight);

    let targetRotX = 0;
    let targetRotY = 0;
    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const handleMouseMove = (event) => {
      const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetRotY = nx * 0.9;
      targetRotX = ny * 0.55;
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        renderer.setSize(width, height);
        updateSpherePlacement(width, height);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (!isVisible) return;

        const elapsed = clock.getElapsedTime();
        material.uniforms.uTime.value = elapsed;

        const autoY = elapsed * 0.14;
        const autoX = Math.sin(elapsed * 0.25) * 0.12;
        sphereGroup.rotation.y += (autoY + targetRotY - sphereGroup.rotation.y) * 0.05;
        sphereGroup.rotation.x += (autoX + targetRotX - sphereGroup.rotation.x) * 0.05;

        renderer.render(scene, camera);
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return <div ref={containerRef} className="hero-canvas-wrap" aria-hidden="true" />;
}
