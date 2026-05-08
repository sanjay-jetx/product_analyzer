import { motion } from 'framer-motion';

export default function Meter({ value = 0, max = 10, title = 'Toxicity meter', inverted = true }) {
  const v = Number(value);
  const safe = Number.isFinite(v) ? v : 0;
  const pct = Math.max(0, Math.min(1, safe / max));
  const pos = inverted ? 1 - pct : pct;

  const label = Number.isFinite(v) ? `${v.toFixed(0)}/${max}` : '—';
  return (
    <div className="meter glass">
      <div className="meter-head">
        <div className="meter-title">{title}</div>
        <div className="meter-val">{label}</div>
      </div>
      <div className="meter-track">
        <div className="meter-grad" />
        <motion.div
          className="meter-ind"
          initial={{ left: '0%' }}
          animate={{ left: `${pos * 100}%` }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <div className="meter-sub">Computed from chemical profile, irritants, endocrine disruptors, and sensitizers.</div>
    </div>
  );
}

