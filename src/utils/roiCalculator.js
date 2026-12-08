/**
 * Results calculator maths and formatting (single source of truth).
 *
 * Current revenue    = spend × current ROAS
 * Projected ROAS     = current ROAS × (1 + improvement / 100)
 * Projected revenue  = spend × projected ROAS
 * Additional monthly = projected revenue − current revenue
 * Additional annual  = additional monthly × 12
 */

export const ROI_INPUTS = {
  spend: { min: 100000, max: 5000000, step: 50000, initial: 500000 },
  roas: { min: 1, max: 8, step: 0.1, initial: 2 },
  improvement: { min: 5, max: 100, step: 5, initial: 20 },
};

export function calculateRoi(spend, currentRoas, improvementPct) {
  const safeSpend = Math.max(0, spend);
  const safeRoas = Math.max(0, currentRoas);
  const safeImprovement = Math.max(0, improvementPct);

  const currentRevenue = safeSpend * safeRoas;
  const projectedRoas = safeRoas * (1 + safeImprovement / 100);
  const projectedRevenue = safeSpend * projectedRoas;
  const extraMonthly = projectedRevenue - currentRevenue;
  const extraAnnual = extraMonthly * 12;

  return { currentRevenue, projectedRoas, projectedRevenue, extraMonthly, extraAnnual };
}

/** Compact Indian currency: ₹5,000 · ₹4.5 L · ₹1.25 Cr */
export function formatINR(value) {
  const rounded = Math.max(0, Math.round(value));
  if (rounded >= 1e7) return `₹${(rounded / 1e7).toFixed(2)} Cr`;
  if (rounded >= 1e5) return `₹${(rounded / 1e5).toFixed(1)} L`;
  return `₹${rounded.toLocaleString('en-IN')}`;
}

/** Full Indian digit grouping: ₹5,00,000 */
export function formatINRFull(value) {
  return `₹${Math.max(0, Math.round(value)).toLocaleString('en-IN')}`;
}

export function formatRoas(value, decimals = 1) {
  return `${value.toFixed(decimals)}×`;
}
