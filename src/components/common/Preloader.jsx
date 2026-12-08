import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import logoImg from '../../assets/images/logo.png';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Branded preloader with animated percentage counter and smooth curtain exit.
 */
export default function Preloader({ onReady }) {
  const [count, setCount] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const overlayRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setCount(100);
      setDismissed(true);
      onReady?.();
      return undefined;
    }

    const counterObj = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setDismissed(true);
      },
    });

    tl.to(counterObj, {
      val: 100,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: () => {
        setCount(Math.round(counterObj.val));
      },
    })
      .to({}, { duration: 0.16 })
      .add(() => {
        onReady?.();
      })
      .to(overlayRef.current, {
        yPercent: -100,
        duration: 0.85,
        ease: 'power4.inOut',
      });

    return () => {
      tl.kill();
    };
  }, [reducedMotion, onReady]);

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      className="preloader"
      aria-hidden="true"
    >
      <div className="preloader-inner">
        <img
          src={logoImg}
          alt=""
          className="preloader-logo"
          width="72"
          height="72"
        />
        <b className="preloader-count">{count}</b>
        <span className="preloader-label">VYTALIS MEDIA</span>
      </div>
    </div>
  );
}
