import { memo, useMemo, useState } from 'react';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';
import {
  ROI_INPUTS,
  calculateRoi,
  formatINR,
  formatINRFull,
  formatRoas,
} from '../../utils/roiCalculator';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';

/**
 * Tweened number display. Owns its own animation state so per-frame updates
 * re-render only this text node, not the whole calculator.
 */
const AnimatedValue = memo(function AnimatedValue({ value, format }) {
  const animated = useAnimatedNumber(value);
  return format(animated);
});

/** Labelled range input with a prominent live value and a filled active track. */
const RangeField = memo(function RangeField({
  id,
  label,
  value,
  displayValue,
  config,
  scale,
  onChange,
}) {
  const fill = ((value - config.min) / (config.max - config.min)) * 100;

  return (
    <div className="roi-field">
      <div className="roi-field-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="roi-field-value">
          {displayValue}
        </output>
      </div>
      <input
        id={id}
        className="roi-range"
        type="range"
        min={config.min}
        max={config.max}
        step={config.step}
        value={value}
        aria-valuetext={displayValue}
        style={{ '--fill': `${fill}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {scale ? (
        <div className="roi-range-scale" aria-hidden="true">
          <span>{scale[0]}</span>
          <span>{scale[1]}</span>
        </div>
      ) : null}
    </div>
  );
});

/**
 * Current vs projected monthly revenue on one shared scale. The projected bar is
 * split into the current base and the uplift, so the gap is the additional revenue.
 */
function RevenueComparison({ current, projected }) {
  const currentShare = projected > 0 ? (current / projected) * 100 : 100;

  return (
    <div className="roi-compare" role="group" aria-label="Current versus projected monthly revenue">
      <div className="roi-compare-row">
        <div className="roi-compare-head">
          <span>Current revenue / mo</span>
          <b>
            <AnimatedValue value={current} format={formatINR} />
          </b>
        </div>
        <div className="roi-compare-track" aria-hidden="true">
          <span className="roi-compare-base" style={{ width: `${currentShare}%` }} />
        </div>
      </div>

      <div className="roi-compare-row is-projected">
        <div className="roi-compare-head">
          <span>Projected revenue / mo</span>
          <b>
            <AnimatedValue value={projected} format={formatINR} />
          </b>
        </div>
        <div className="roi-compare-track" aria-hidden="true">
          <span className="roi-compare-base" style={{ width: `${currentShare}%` }} />
          <span className="roi-compare-uplift" style={{ width: `${100 - currentShare}%` }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Results: interactive revenue-uplift calculator. Inputs update every result
 * instantly; figures are illustrative and computed by utils/roiCalculator.
 */
export default function ROICalculator() {
  const [spend, setSpend] = useState(ROI_INPUTS.spend.initial);
  const [currentRoas, setCurrentRoas] = useState(ROI_INPUTS.roas.initial);
  const [improvementPct, setImprovementPct] = useState(ROI_INPUTS.improvement.initial);

  const metrics = useMemo(
    () => calculateRoi(spend, currentRoas, improvementPct),
    [spend, currentRoas, improvementPct]
  );

  const summary = `Additional monthly revenue ${formatINR(metrics.extraMonthly)}. Projected monthly revenue ${formatINR(metrics.projectedRevenue)} versus ${formatINR(metrics.currentRevenue)} today. Projected ROAS ${formatRoas(metrics.projectedRoas, 2)}. Additional annual revenue ${formatINR(metrics.extraAnnual)}.`;

  return (
    <section className="section light-section pad roi-section" id="roi">
      <SectionHeading
        eyebrow="Results"
        title="See what better performance"
        emphasis="could be worth."
      />

      <div className="roi-console rv" data-sticky-cta-hide>
        <div className="roi-results">
          <span className="roi-label">Additional monthly revenue</span>
          <div className="roi-primary" aria-hidden="true">
            +<AnimatedValue value={metrics.extraMonthly} format={formatINR} />
          </div>
          <p className="roi-disclaimer">Illustrative estimate, not a guaranteed outcome.</p>

          <RevenueComparison
            current={metrics.currentRevenue}
            projected={metrics.projectedRevenue}
          />

          <dl className="roi-metrics">
            <div>
              <dt>Projected ROAS</dt>
              <dd>
                <span className="roi-metric-from">{formatRoas(currentRoas)}</span>
                <span aria-hidden="true"> → </span>
                <span className="sr-only"> to </span>
                {formatRoas(metrics.projectedRoas, 2)}
              </dd>
            </div>
            <div>
              <dt>Additional annual revenue</dt>
              <dd>
                <AnimatedValue value={metrics.extraAnnual} format={formatINR} />
              </dd>
            </div>
          </dl>

          <p className="sr-only" aria-live="polite">
            {summary}
          </p>
        </div>

        <div className="roi-inputs">
          <span className="roi-label roi-inputs-label">Your numbers</span>
          <RangeField
            id="roi-spend"
            label="Monthly ad spend"
            value={spend}
            displayValue={formatINRFull(spend)}
            config={ROI_INPUTS.spend}
            scale={[formatINR(ROI_INPUTS.spend.min), formatINR(ROI_INPUTS.spend.max)]}
            onChange={setSpend}
          />
          <RangeField
            id="roi-roas"
            label="Current ROAS"
            value={currentRoas}
            displayValue={formatRoas(currentRoas)}
            config={ROI_INPUTS.roas}
            scale={[formatRoas(ROI_INPUTS.roas.min), formatRoas(ROI_INPUTS.roas.max)]}
            onChange={setCurrentRoas}
          />
          <RangeField
            id="roi-improvement"
            label="Target improvement"
            value={improvementPct}
            displayValue={`${improvementPct}%`}
            config={ROI_INPUTS.improvement}
            scale={[`${ROI_INPUTS.improvement.min}%`, `${ROI_INPUTS.improvement.max}%`]}
            onChange={setImprovementPct}
          />
        </div>

        <div className="roi-actions">
          <Button variant="y" href="#book">
            Turn this into a plan →
          </Button>
          <Button variant="g" href="#book">
            Book a call →
          </Button>
        </div>
      </div>
    </section>
  );
}
