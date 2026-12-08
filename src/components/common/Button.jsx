import { useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Branded CTA button/link with optional subtle magnetic pointer attraction.
 */
export default function Button({
  children,
  variant = 'y',
  href,
  className = '',
  magnetic = true,
  type = 'button',
  onClick,
  ...props
}) {
  const elRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const handleMouseMove = (event) => {
    if (!magnetic || reducedMotion || !elRef.current) return;
    const rect = elRef.current.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left - rect.width / 2) * 0.14;
    const offsetY = (event.clientY - rect.top - rect.height / 2) * 0.22;
    elRef.current.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (elRef.current) {
      elRef.current.style.transform = '';
    }
  };

  const classes = `btn ${variant} ${className}`.trim();

  if (href) {
    return (
      <a
        ref={elRef}
        href={href}
        className={classes}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef}
      type={type}
      className={classes}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}
