import { MARQUEE_ROW_ONE, MARQUEE_ROW_TWO } from '../../data/navigation';

/**
 * Dual-band infinite scrolling capability marquee.
 */
export default function Marquee() {
  const rowOneRepeated = [...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE];
  const rowTwoRepeated = [...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO];

  return (
    <div className="marquee-section" aria-hidden="true">
      <div className="marquee-track">
        {rowOneRepeated.map((word, index) => (
          <span
            key={`r1-${index}`}
            className={(index + 1) % 3 === 0 ? 'is-accent' : undefined}
          >
            {word}
          </span>
        ))}
      </div>
      <div className="marquee-track reverse">
        {rowTwoRepeated.map((word, index) => (
          <span
            key={`r2-${index}`}
            className={(index + 1) % 3 === 0 ? 'is-accent' : undefined}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
