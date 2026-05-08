import { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function ProgressRing({
  value,
  max = 10,
  size = 168,
  stroke = 14,
  label = 'Safety score'
}) {
  const pct = Math.max(0, Math.min(1, (Number(value) || 0) / max));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * pct;

  const display = useMemo(() => {
    const v = Number(value);
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(1).replace(/\.0$/, '');
  }, [value]);

  return (
    <div className="ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring-svg" aria-label={label}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(31, 209, 154, 1)" />
            <stop offset="100%" stopColor="rgba(205, 255, 245, 1)" />
          </linearGradient>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(15, 23, 42, 0.08)"
          strokeWidth={stroke}
          fill="transparent"
        />

        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          initial={{ strokeDasharray: `0 ${c}` }}
          animate={{ strokeDasharray: `${dash} ${c - dash}` }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>

      <div className="ring-center">
        <div className="ring-top">Safety</div>
        <div className="ring-value">{display}</div>
        <div className="ring-sub">/ {max}</div>
      </div>
    </div>
  );
}

