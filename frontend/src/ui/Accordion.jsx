import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export function AccordionItem({ title, badge, tone = 'neutral', children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`acc glass tone-${tone}`}>
      <button className="acc-head" type="button" onClick={() => setOpen((v) => !v)}>
        <div className="acc-title">
          <span>{title}</span>
          {badge ? <span className={`acc-badge b-${tone}`}>{badge}</span> : null}
        </div>
        <motion.span className="acc-chev" animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown size={18} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            className="acc-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="acc-inner">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

