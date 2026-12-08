import { useMemo, useState } from 'react';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';

function formatINR(value) {
  const rounded = Math.round(value);
  if (rounded >= 1e7) {
    return `₹${(rounded / 1e7).toFixed(2)} Cr`;
  }
  if (rounded >= 1e5) {
    return `₹${(rounded / 1e5).toFixed(1)} L`;
  }
  return `₹${rounded.toLocaleString('en-IN')}`;
}

const BAR_COUNT = 14;

/**
 * Interactive ROI Calculator with live Indian currency outputs and smooth number transitions.
 */
export default function ROICalculator() {
  const [spend, setSpend] = useState(500000);
  const [currentRoas, setCurrentRoas] = useState(2.0);
  const [improvementPct, setImprovementPct] = useState(20);

  const metrics = useMemo(() => {
    const currentRevenue = spend * currentRoas;
    const projectedRoas = currentRoas * (1 + improvementPct / 100);
    const projectedRevenue = spend * projectedRoas;
    const extraMonthly = projectedRevenue - currentRevenue;
    const extraAnnual = extraMonthly * 12;

    return {
      currentRevenue,
      projectedRoas,
      projectedRevenue,
      extraMonthly,
      extraAnnual,
    };
  }, [spend, currentRoas, improvementPct]);

  const animExtraMonthly = useAnimatedNumber(metrics.extraMonthly);
  const animCurrentRev = useAnimatedNumber(metrics.currentRevenue);
  const animProjectedRev = useAnimatedNumber(metrics.projectedRevenue);
  const animExtraAnnual = useAnimatedNumber(metrics.extraAnnual);

  const barHeights = useMemo(() => {
    const ratio = Math.min(1, 0.4 + improvementPct / 100);
    return Array.from({ length: BAR_COUNT }, (_, idx) =>
      Math.round(25 + (idx / (BAR_COUNT - 1)) * 75 * ratio)
    );
  }, [improvementPct]);

  return (
    <section className="section light-section pad" id="roi">
      <SectionHeading
        eyebrow="Do the math"
        title="What is a better funnel"
        emphasis="worth?"
      />

      <div className="tool-grid rv">
        <div className="panel">
          <label className="slider-label" htmlFor="roi-spend">
            <span>Monthly ad spend</span>
            <b>₹{spend.toLocaleString('en-IN')}</b>
          </label>
          <input
            id="roi-spend"
            className="range-input"
            type="range"
            min="100000"
            max="5000000"
            step="50000"
            value={spend}
            onChange={(e) => setSpend(Number(e.target.value))}
          />

          <label className="slider-label" htmlFor="roi-roas">
            <span>Current ROAS</span>
            <b>{currentRoas.toFixed(1)}×</b>
          </label>
          <input
            id="roi-roas"
            className="range-input"
            type="range"
            min="1"
            max="8"
            step="0.1"
            value={currentRoas}
            onChange={(e) => setCurrentRoas(Number(e.target.value))}
          />

          <label className="slider-label" htmlFor="roi-improvement">
            <span>Target improvement</span>
            <b>{improvementPct}%</b>
          </label>
          <input
            id="roi-improvement"
            className="range-input"
            type="range"
            min="5"
            max="100"
            step="5"
            value={improvementPct}
            onChange={(e) => setImprovementPct(Number(e.target.value))}
          />

          <p className="disclaimer-note">
            Illustrative estimate, not a guaranteed outcome. Projected ROAS ={' '}
            {metrics.projectedRoas.toFixed(2)}×.
          </p>
        </div>

        <div className="panel dark" aria-live="polite">
          <span className="roi-kicker">ADDITIONAL MONTHLY REVENUE</span>
          <div className="roi-big">+{formatINR(animExtraMonthly)}</div>
          <p className="roi-submeta">
            Projected ROAS: {metrics.projectedRoas.toFixed(2)}× ({improvementPct}% lift)
          </p>

          <div className="roi-bars" aria-hidden="true">
            {barHeights.map((height, idx) => (
              <span key={idx} style={{ height: `${height}%` }} />
            ))}
          </div>

          <div className="roi-stats-row">
            <div>
              <b>{formatINR(animCurrentRev)}</b>
              <span>Current revenue / mo</span>
            </div>
            <div>
              <b>{formatINR(animProjectedRev)}</b>
              <span>Projected revenue / mo</span>
            </div>
            <div>
              <b>{formatINR(animExtraAnnual)}</b>
              <span>Additional annual revenue</span>
            </div>
          </div>

          <p style={{ marginTop: 24 }}>
            <Button variant="y" href="#book">
              Turn this into a plan →
            </Button>
          </p>
        </div>
      </div>
    </section>
  );
}
