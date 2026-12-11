import { useId } from 'react';

/**
 * Line illustrations for the five Approach stages. Each sits in a black stop on
 * the journey path. They rest in a dim state and play their moment when the
 * parent `.journey-step` gets `.is-reached` (all motion lives in CSS, so the
 * reduced-motion rules show the finished state with no animation).
 */

/** 01 Ideate: a bulb that switches on, with a soft glow and short rays. */
function Bulb() {
  const glow = `ill-glow-${useId().replace(/:/g, '')}`;
  return (
    <svg className="ill ill-bulb" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <filter id={glow} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <circle className="ill-bulb-glow" cx="60" cy="50" r="24" filter={`url(#${glow})`} />
      <g className="ill-bulb-rays">
        {[-76, -38, 0, 38, 76].map((deg, i) => (
          <line
            key={deg}
            x1="60"
            y1="16"
            x2="60"
            y2="9"
            style={{ '--a': `${deg}deg`, '--i': i }}
            className="ill-ray"
          />
        ))}
      </g>
      <path
        className="ill-bulb-glass"
        d="M60 26a22 22 0 0 1 13 39.8c-2.6 2-4 4.5-4 7.6V76H51v-2.6c0-3.1-1.4-5.6-4-7.6A22 22 0 0 1 60 26z"
      />
      <path className="ill-bulb-filament" d="M54 70v-7.5c0-3.8 2.6-6.5 6-6.5s6 2.7 6 6.5V70" />
      <path className="ill-line" d="M51 82h18M52.5 88h15" />
      <path className="ill-line" d="M56 94h8" />
    </svg>
  );
}

/** 02 Strategy: planning nodes connect, then the target locks in. */
function Target() {
  return (
    <svg className="ill ill-target" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="ill-target-links">
        <path pathLength="1" d="M28 36L52 54" />
        <path pathLength="1" d="M30 88L52 70" />
        <path pathLength="1" d="M94 30L78 50" />
      </g>
      <g className="ill-target-nodes">
        <circle cx="26" cy="34" r="6" style={{ '--i': 0 }} />
        <circle cx="28" cy="90" r="6" style={{ '--i': 1 }} />
        <circle cx="96" cy="28" r="6" style={{ '--i': 2 }} />
      </g>
      <g className="ill-target-rings">
        <circle cx="64" cy="62" r="22" />
        <circle cx="64" cy="62" r="13" />
        <path d="M64 33v8M64 83v8M35 62h8M85 62h8" />
      </g>
      <circle className="ill-target-core" cx="64" cy="62" r="5.5" />
    </svg>
  );
}

/** 03 Launch: the rocket ignites and lifts. */
function Rocket() {
  return (
    <svg className="ill ill-rocket" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="ill-rocket-trail">
        <path d="M44 92v12M76 92v12M60 100v14" />
      </g>
      <g className="ill-rocket-craft">
        <g className="ill-rocket-flame">
          <path className="ill-flame-outer" d="M51 76c0 10 4 18 9 24 5-6 9-14 9-24z" />
          <path className="ill-flame-inner" d="M55.5 76c0 6 2 11 4.5 15 2.5-4 4.5-9 4.5-15z" />
        </g>
        <path
          className="ill-rocket-body"
          d="M60 20c11 8.5 15 21 15 35v19H45V55c0-14 4-26.5 15-35z"
        />
        <path className="ill-rocket-fin" d="M45 58l-10 13v9l10-5zM75 58l10 13v9l-10-5z" />
        <circle className="ill-rocket-window" cx="60" cy="46" r="6" />
      </g>
    </svg>
  );
}

/** 04 Test: two creative variants, indicators fill, B wins. */
function Split() {
  return (
    <svg className="ill ill-split" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="ill-variant ill-variant-a">
        <rect className="ill-card" x="20" y="30" width="36" height="54" rx="5" />
        <rect className="ill-art" x="25" y="35" width="26" height="20" rx="2.5" />
        <text className="ill-letter" x="38" y="70">A</text>
        <rect className="ill-meter-track" x="25" y="76" width="26" height="3.5" rx="1.75" />
        <rect className="ill-meter" x="25" y="76" width="26" height="3.5" rx="1.75" />
      </g>
      <g className="ill-variant ill-variant-b">
        <rect className="ill-card" x="64" y="30" width="36" height="54" rx="5" />
        <rect className="ill-art" x="69" y="35" width="26" height="20" rx="2.5" />
        <text className="ill-letter" x="82" y="70">B</text>
        <rect className="ill-meter-track" x="69" y="76" width="26" height="3.5" rx="1.75" />
        <rect className="ill-meter" x="69" y="76" width="26" height="3.5" rx="1.75" />
      </g>
      <g className="ill-winner">
        <circle cx="98" cy="31" r="8" />
        <path d="M94.3 31.2l2.6 2.6 4.9-5" />
      </g>
    </svg>
  );
}

/** 05 Scale: bars grow one after another, a trend line climbs, the chart lifts. */
function Growth() {
  const bars = [
    { x: 30, h: 16 },
    { x: 46, h: 26 },
    { x: 62, h: 38 },
    { x: 78, h: 52 },
  ];
  return (
    <svg className="ill ill-growth" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="ill-growth-chart">
        <path className="ill-line" d="M24 88h72" />
        {bars.map((b, i) => (
          <rect
            key={b.x}
            className="ill-bar"
            x={b.x}
            y={86 - b.h}
            width="11"
            height={b.h}
            rx="2"
            style={{ '--i': i }}
          />
        ))}
        <path className="ill-trend" pathLength="1" d="M28 66l17-9 15 3 30-27" />
        <path className="ill-trend-head" d="M80 32h11v11" />
      </g>
    </svg>
  );
}

export const STAGE_ILLUSTRATIONS = [Bulb, Target, Rocket, Split, Growth];
