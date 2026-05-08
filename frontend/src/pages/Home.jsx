import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Moon, Sparkles, Sun, Upload, ScanLine, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useScan } from '../app/scanContext';
import { useTheme } from '../app/useTheme';

function HeroCard({ onScan, onUpload }) {
  return (
    <div className="home-hero glass">
      <div className="home-hero-top">
        <div className="home-badge">
          <Sparkles size={16} />
          <span>AI Product Safety</span>
        </div>
        <div className="home-hero-title">
          <h1>
            Scan. Decode.
            <br />
            <span className="home-gradient">Trust</span> what you use.
          </h1>
          <p>
            Point your camera at an ingredient label. Get an instant safety score, toxicity meter, and an AI expert verdict —
            in a premium mobile experience.
          </p>
        </div>
      </div>

      <div className="home-hero-actions">
        <motion.button className="btn-primary" whileTap={{ scale: 0.98 }} whileHover={{ y: -1 }} onClick={onScan} type="button">
          <ScanLine size={18} />
          <span>Live Scan</span>
          <ArrowRight size={18} style={{ marginLeft: 'auto' }} />
        </motion.button>
        <motion.button className="btn-secondary" whileTap={{ scale: 0.99 }} whileHover={{ y: -1 }} onClick={onUpload} type="button">
          <Upload size={18} />
          <span>Upload Image</span>
        </motion.button>
      </div>

      <div className="home-hero-floating" aria-hidden>
        <div className="float-card glass">
          <div className="float-icon ok">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="float-title">Safety Score</div>
            <div className="float-value">8.6 / 10</div>
          </div>
        </div>
        <div className="float-card glass">
          <div className="float-icon warn">
            <TriangleAlert size={18} />
          </div>
          <div>
            <div className="float-title">Flagged Ingredients</div>
            <div className="float-value">2 found</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RecentScans({ scans, onOpen }) {
  const items = useMemo(() => scans.slice(0, 6), [scans]);
  return (
    <div className="section">
      <div className="section-head">
        <h2>Recent scans</h2>
        <span className="section-sub">Your latest AI analyses</span>
      </div>

      {items.length === 0 ? (
        <div className="empty glass">
          <div className="empty-title">No scans yet</div>
          <div className="empty-sub">Start with a live scan or upload an ingredient photo.</div>
        </div>
      ) : (
        <div className="recent-grid">
          {items.map((s) => (
            <button key={s.id} className="recent-card glass" type="button" onClick={() => onOpen(s)}>
              <div className="recent-thumb" style={{ backgroundImage: s.imageUrl ? `url(${s.imageUrl})` : undefined }} />
              <div className="recent-meta">
                <div className="recent-name">{s.productName || 'Scanned Product'}</div>
                <div className="recent-sub">
                  <span className="pill">{s.category || 'Analysis'}</span>
                  <span className="dot" />
                  <span className="muted">{new Date(s.timestamp).toLocaleString()}</span>
                </div>
              </div>
              <div className="recent-score">
                <span className="score">{typeof s.safetyScore === 'number' ? s.safetyScore : '—'}</span>
                <span className="muted">/10</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { recentScans, setLastResult } = useScan();
  const { theme, toggle } = useTheme();

  return (
    <div className="page">
      <div className="topbar">
        <div className="topbar-title">
          <div className="appmark">PS</div>
          <div>
            <div className="appname">Product Safety</div>
            <div className="appsub">AI Analyzer</div>
          </div>
        </div>

        <button className="icon-btn glass" type="button" onClick={toggle} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <HeroCard onScan={() => navigate('/scan')} onUpload={() => navigate('/scan?mode=upload')} />

      <RecentScans
        scans={recentScans}
        onOpen={(s) => {
          if (s.result) setLastResult(s.result);
          navigate('/results');
        }}
      />
    </div>
  );
}

