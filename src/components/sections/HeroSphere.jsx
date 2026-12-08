import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewportTier } from '../../hooks/useViewportTier';

const CAMERA_FOV = 42;
const CAMERA_Z = 6.2;

/** Slow continuous spin (rad/s) around a tilted axis, so it reads as 3D. */
const SPIN_SPEED = 0.16;
const SPIN_AXIS_TILT = { x: 0.2, z: 0.34 };
/** Clamp per-frame delta so tab switches / off-screen pauses never cause a jump. */
const MAX_FRAME_DELTA = 1 / 20;

/**
 * Per-breakpoint rendering budget and look.
 * - sideOpacity: sphere sits beside the copy (no text overlap) — can be brighter.
 * - behindOpacity: sphere sits behind the copy (mobile / narrow tablet) — kept dim.
 */
const SPHERE_PROFILES = {
  compact: {
    count: 520,
    maxDpr: 1.5,
    antialias: false,
    pointSize: 4.6,
    sideOpacity: 0.55,
    behindOpacity: 0.72,
    pointerParallax: false,
  },
  medium: {
    count: 640,
    maxDpr: 2,
    antialias: true,
    pointSize: 5.2,
    sideOpacity: 0.8,
    behindOpacity: 0.6,
    pointerParallax: true,
  },
  wide: {
    count: 900,
    maxDpr: 2,
    antialias: true,
    pointSize: 5.4,
    sideOpacity: 0.85,
    behindOpacity: 0.6,
    pointerParallax: true,
  },
};

const BRAND_YELLOW = new THREE.Color('#F2EA1A');
const BRAND_ORANGE = new THREE.Color('#E75F2A');
const BRAND_IVORY = new THREE.Color('#EAEADC');

/** Layout box of `el` relative to `ancestor`, ignoring CSS transforms (entrance animations). */
function boxWithin(el, ancestor) {
  let x = 0;
  let y = 0;
  let node = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  if (node !== ancestor) {
    const a = ancestor.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { left: r.left - a.left, top: r.top - a.top, right: r.right - a.left, bottom: r.bottom - a.top };
  }
  return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight };
}

/**
 * Pixel boxes (relative to the hero) of the copy the sphere must respect:
 * each headline line, the description, and each CTA button.
 */
function measureContent(content, hero) {
  const lines = [...content.querySelectorAll('.hero-line')];
  const copy = content.querySelector('.hero-copy');
  const buttons = [...content.querySelectorAll('.hero-cta-group .btn')];
  if (!lines.length || !buttons.length) return null;

  const lineBoxes = lines.map((el) => boxWithin(el, hero));
  const buttonBoxes = buttons.map((el) => boxWithin(el, hero));
  const boxes = [...lineBoxes, ...(copy ? [boxWithin(copy, hero)] : []), ...buttonBoxes];

  return {
    boxes,
    top: Math.min(...lineBoxes.map((b) => b.top)),
    bottom: Math.max(...buttonBoxes.map((b) => b.bottom)),
  };
}

function circleHitsBox(cx, cy, r, box, gap) {
  const dx = Math.max(box.left - gap - cx, 0, cx - (box.right + gap));
  const dy = Math.max(box.top - gap - cy, 0, cy - (box.bottom + gap));
  return dx * dx + dy * dy < r * r;
}

/**
 * Sphere placement in pixels. Spans the content block vertically (headline → CTAs).
 * "side": the largest circle on the right that clears every text box.
 * Portrait tablets fall back to the open band above the headline.
 * "behind": centred behind the content when there is no room beside it (mobile).
 */
function computePlacement(tier, width, height, content) {
  const span = content.bottom - content.top;
  const cy = (content.top + content.bottom) / 2;
  const edge = Math.max(width * 0.045, 20);

  if (tier !== 'compact') {
    const gap = Math.max(width * 0.025, 24);
    const rMax = Math.min(span * 0.62, height * 0.46, cy - edge, height - edge - cy);
    const fits = (r) => {
      const cx = width - edge - r;
      return !content.boxes.some((box) => circleHitsBox(cx, cy, r, box, gap));
    };

    let lo = 0;
    let hi = Math.max(rMax, 0);
    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }

    if (lo >= Math.max(110, span * 0.28)) {
      return { mode: 'side', r: lo, cx: width - edge - lo, cy };
    }

    // Tall, narrow viewports (portrait tablet): use the open band above the headline.
    const headerClearance = 96;
    const rAbove = Math.min((content.top - headerClearance - gap) / 2, width * 0.36);
    if (rAbove >= 140) {
      return {
        mode: 'side',
        r: rAbove,
        cx: Math.min(width * 0.6, width - edge - rAbove),
        cy: content.top - gap - rAbove,
      };
    }
  }

  const r = Math.min(span * 0.5, width / 2 - edge * 0.6);
  return { mode: 'behind', r, cx: width / 2, cy };
}

/** Fibonacci-distributed unit sphere with per-point phase, scale and brand colour. */
function createSphereGeometry(count) {
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const scales = new Float32Array(count);
  const colors = new Float32Array(count * 3);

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

    const c = i % 11 === 0 ? BRAND_ORANGE : i % 7 === 0 ? BRAND_IVORY : BRAND_YELLOW;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function createSphereMaterial(profile, dpr) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uRadius: { value: 1 },
      uPointSize: { value: profile.pointSize },
      uOpacity: { value: profile.sideOpacity },
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aScale;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uRadius;
      uniform float uPointSize;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = color;
        float pulse = 0.5 + 0.5 * sin(uTime * 1.4 + aPhase);
        vec3 pos = position * (uRadius + pulse * 0.035);
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float depthNorm = clamp((mvPosition.z + 7.5) / 3.5, 0.15, 1.0);
        vAlpha = depthNorm * (0.45 + 0.55 * pulse) * uOpacity;
        gl_PointSize = (uPointSize * aScale * uPixelRatio) * (4.5 / -mvPosition.z);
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
}

/**
 * Three.js Fibonacci particle sphere. Positioned from the measured hero copy so it
 * frames the content (beside it on desktop, behind it on mobile), rotates slowly and
 * continuously on a tilted axis, pauses off-screen, and is static under reduced motion.
 */
export default function HeroSphere({ contentRef }) {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const tier = useViewportTier();

  useEffect(() => {
    const container = containerRef.current;
    const hero = container?.parentElement;
    if (!container || !hero) return undefined;

    const profile = SPHERE_PROFILES[tier];

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: profile.antialias,
        powerPreference: tier === 'compact' ? 'low-power' : 'high-performance',
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);
    renderer.setPixelRatio(dpr);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
    camera.position.z = CAMERA_Z;

    const geometry = createSphereGeometry(profile.count);
    const material = createSphereMaterial(profile, dpr);
    const points = new THREE.Points(geometry, material);

    // placementGroup: position + pointer parallax; tiltGroup: fixed tilted axis;
    // points: continuous spin around that tilted axis.
    const placementGroup = new THREE.Group();
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.set(SPIN_AXIS_TILT.x, 0, SPIN_AXIS_TILT.z);
    tiltGroup.add(points);
    placementGroup.add(tiltGroup);
    scene.add(placementGroup);

    const render = () => renderer.render(scene, camera);
    let disposed = false;

    const applyLayout = () => {
      if (disposed) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;

      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const content = contentRef?.current ? measureContent(contentRef.current, hero) : null;
      const placement = content
        ? computePlacement(tier, width, height, content)
        : { mode: 'behind', r: Math.min(width, height) * 0.3, cx: width * 0.7, cy: height * 0.5 };

      // Pixels → world units on the z = 0 plane. Divide by the perspective bulge so
      // the sphere's on-screen silhouette (not its centre plane) matches the target.
      const halfH = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * CAMERA_Z;
      const worldPerPx = (2 * halfH) / height;
      const rWorld = placement.r * worldPerPx;
      const bulge = CAMERA_Z / Math.sqrt(Math.max(CAMERA_Z ** 2 - rWorld ** 2, 1));

      material.uniforms.uRadius.value = rWorld / bulge;
      material.uniforms.uOpacity.value =
        placement.mode === 'side' ? profile.sideOpacity : profile.behindOpacity;
      placementGroup.position.set(
        (placement.cx - width / 2) * worldPerPx,
        (height / 2 - placement.cy) * worldPerPx,
        0
      );

      if (reducedMotion) render();
    };

    applyLayout();

    const resizeObserver = new ResizeObserver(() => applyLayout());
    resizeObserver.observe(container);
    if (contentRef?.current) resizeObserver.observe(contentRef.current);
    document.fonts?.ready.then(applyLayout).catch(() => {});

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let targetRotX = 0;
    let targetRotY = 0;
    const handleMouseMove = (event) => {
      targetRotY = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.5;
      targetRotX = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.3;
    };
    const usePointer =
      !reducedMotion && profile.pointerParallax && window.matchMedia('(pointer: fine)').matches;
    if (usePointer) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    let rafId = 0;
    if (!reducedMotion) {
      const clock = new THREE.Clock();
      let time = 0;

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), MAX_FRAME_DELTA);
        if (!isVisible) return;

        time += dt;
        material.uniforms.uTime.value = time;
        points.rotation.y = time * SPIN_SPEED;

        const swayX = Math.sin(time * 0.2) * 0.06;
        placementGroup.rotation.y += (targetRotY - placementGroup.rotation.y) * 0.04;
        placementGroup.rotation.x += (swayX + targetRotX - placementGroup.rotation.x) * 0.04;
        render();
      };
      animate();
    }

    return () => {
      disposed = true;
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
  }, [reducedMotion, tier, contentRef]);

  return <div ref={containerRef} className="hero-canvas-wrap" aria-hidden="true" />;
}
