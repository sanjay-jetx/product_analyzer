import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CircleAlert,
  ClipboardCheck,
  Flame,
  Shield,
  Sparkles,
  TriangleAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useScan } from '../app/scanContext';
import ProgressRing from '../ui/ProgressRing';
import Meter from '../ui/Meter';
import { AccordionItem } from '../ui/Accordion';

function clampScore(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 5;
  return Math.max(1, Math.min(10, n));
}

function levelTone(level) {
  const s = String(level || '').toLowerCase();
  if (s.includes('risk') || s.includes('danger')) return 'danger';
  if (s.includes('moderate') || s.includes('caution')) return 'warn';
  return 'safe';
}

function TonePill({ tone, children }) {
  return <span className={`tone-pill t-${tone}`}>{children}</span>;
}

function ProductHeader({ imageUrl, ov, safety, timestamp }) {
  const tone = levelTone(safety?.safetyLevel);
  return (
    <div className="res-hero glass">
      <div className="res-hero-media">
        <div className="res-img" style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : undefined }} />
        <div className="res-media-fade" aria-hidden />
      </div>
      <div className="res-hero-body">
        <div className="res-kicker">
          <span className="home-badge" style={{ margin: 0 }}>
            <Sparkles size={16} />
            <span>AI analysis</span>
          </span>
          <TonePill tone={tone}>{safety?.safetyLevel || '—'}</TonePill>
        </div>
        <div className="res-title">
          <h1>{ov?.productName || 'Scanned Product'}</h1>
          <p>{ov?.productCategory || 'Product'} · {ov?.purpose || 'Ingredient safety scan'}</p>
        </div>
        <div className="res-meta">
          <span className="res-meta-item">
            <BadgeCheck size={16} />
            <span>Confidence</span>
            <b>High</b>
          </span>
          <span className="res-meta-item">
            <Calendar size={16} />
            <span>Scanned</span>
            <b>{new Date(timestamp).toLocaleString()}</b>
          </span>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ ov }) {
  return (
    <div className="glass res-card">
      <div className="res-card-head">
        <div className="res-card-ic">
          <ClipboardCheck size={18} />
        </div>
        <div>
          <div className="res-card-title">AI summary</div>
          <div className="res-card-sub">Human-friendly overview</div>
        </div>
      </div>
      <div className="res-card-body">{ov?.aiIntroduction || '—'}</div>
    </div>
  );
}

function ProsCons({ pros = [], cons = [] }) {
  return (
    <div className="res-split">
      <div className="glass res-card">
        <div className="res-card-head">
          <div className="res-card-ic ok">
            <Shield size={18} />
          </div>
          <div>
            <div className="res-card-title">Pros & benefits</div>
            <div className="res-card-sub">What works in your favor</div>
          </div>
        </div>
        <div className="list">
          {(pros || []).slice(0, 4).map((p, i) => (
            <div key={i} className="list-item">
              <span className="dot ok" />
              <span>{p}</span>
            </div>
          ))}
          {(!pros || pros.length === 0) ? <div className="muted">No benefits listed.</div> : null}
        </div>
      </div>

      <div className="glass res-card">
        <div className="res-card-head">
          <div className="res-card-ic warn">
            <Flame size={18} />
          </div>
          <div>
            <div className="res-card-title">Cons & risks</div>
            <div className="res-card-sub">Potential concerns</div>
          </div>
        </div>
        <div className="list">
          {(cons || []).slice(0, 4).map((c, i) => (
            <div key={i} className="list-item">
              <span className="dot warn" />
              <span>{c}</span>
            </div>
          ))}
          {(!cons || cons.length === 0) ? <div className="muted">No risks listed.</div> : null}
        </div>
      </div>
    </div>
  );
}

function Suitability({ safety, bestFor = [], avoidFor = [] }) {
  return (
    <div className="glass res-card">
      <div className="res-card-head">
        <div className="res-card-ic">
          <CircleAlert size={18} />
        </div>
        <div>
          <div className="res-card-title">Suitability</div>
          <div className="res-card-sub">Best for / avoid for / daily use</div>
        </div>
      </div>

      <div className="chips">
        {(bestFor || []).slice(0, 6).map((t, i) => (
          <span className="chip ok" key={`b-${i}`}>{t}</span>
        ))}
        {(avoidFor || []).slice(0, 6).map((t, i) => (
          <span className="chip warn" key={`a-${i}`}>{t}</span>
        ))}
      </div>

      <div className="res-grid">
        <div className="res-field">
          <div className="res-label">Daily use</div>
          <div className="res-value">{safety?.dailyUseSuitability || '—'}</div>
        </div>
        <div className="res-field">
          <div className="res-label">Sensitive users</div>
          <div className="res-value">{safety?.sensitiveUserWarning || '—'}</div>
        </div>
        <div className="res-field">
          <div className="res-label">Long-term usage</div>
          <div className="res-value">{safety?.longTermUsageOpinion || '—'}</div>
        </div>
      </div>
    </div>
  );
}

function ExpertVerdict({ recommendation, verdict }) {
  return (
    <div className="res-verdict glass">
      <div className="res-verdict-top">
        <div className="res-verdict-badge">
          <Sparkles size={16} />
          <span>AI expert</span>
        </div>
        <div className="res-verdict-title">Final verdict</div>
      </div>
      <div className="res-verdict-quote">“{recommendation || '—'}”</div>
      <div className="res-verdict-body">{verdict || '—'}</div>
    </div>
  );
}

export default function Results() {
  const navigate = useNavigate();
  const { lastResult, recentScans } = useScan();

  const imageUrl = recentScans?.[0]?.imageUrl;
  const timestamp = recentScans?.[0]?.timestamp || new Date().toISOString();

  const result = lastResult;
  const ov = result?.productOverview || {};
  const safety = result?.overallSafety || {};
  const score = clampScore(safety?.safetyScore);
  const toxicity = 10 - score;

  const harmful = result?.harmfulIngredients || [];
  const ingredients = result?.ingredientBreakdown || [];
  const ingredientGroups = {
    danger: ingredients.filter((i) => String(i?.safetyLevel).toLowerCase() === 'dangerous'),
    caution: ingredients.filter((i) => String(i?.safetyLevel).toLowerCase() === 'caution'),
    safeList: ingredients.filter((i) => String(i?.safetyLevel).toLowerCase() === 'safe')
  };

  if (!result) {
    return (
      <div className="page">
        <div className="scan-top">
          <button className="icon-btn glass" type="button" onClick={() => navigate('/')}>
            <ArrowLeft size={18} />
          </button>
          <div className="scan-top-title">
            <div className="scan-top-h">Results</div>
            <div className="scan-top-s">No analysis yet</div>
          </div>
          <span style={{ width: 44 }} />
        </div>

        <div className="empty glass">
          <div className="empty-title">Scan to see insights</div>
          <div className="empty-sub">Your premium AI dashboard appears after a scan.</div>
          <div style={{ marginTop: 14 }}>
            <button className="btn-primary" type="button" onClick={() => navigate('/scan')}>
              <Sparkles size={18} />
              <span>Start scanning</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="scan-top">
        <button className="icon-btn glass" type="button" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <div className="scan-top-title">
          <div className="scan-top-h">AI Analysis</div>
          <div className="scan-top-s">Premium health-tech dashboard</div>
        </div>
        <span style={{ width: 44 }} />
      </div>

      <ProductHeader imageUrl={imageUrl} ov={ov} safety={safety} timestamp={timestamp} />

      <div className="res-scoreRow">
        <div className="glass res-card res-score">
          <div className="res-score-top">
            <div className="res-score-title">Safety score</div>
            <TonePill tone={levelTone(safety?.safetyLevel)}>{safety?.safetyLevel || '—'}</TonePill>
          </div>
          <div className="res-score-mid">
            <ProgressRing value={score} max={10} />
          </div>
        </div>

        <div className="res-score-side">
          <Meter value={toxicity} max={10} title="Toxicity meter" inverted={false} />
          <motion.div className="glass res-mini" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="res-mini-ic">
              {ingredientGroups.danger.length > 0 ? <TriangleAlert size={18} /> : <Shield size={18} />}
            </div>
            <div>
              <div className="res-mini-title">Ingredient intelligence</div>
              <div className="res-mini-sub">
                {ingredientGroups.danger.length} dangerous · {ingredientGroups.caution.length} caution · {ingredientGroups.safeList.length} safe
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <SummaryCard ov={ov} />

      <div className="section">
        <div className="section-head">
          <h2>Ingredient analysis</h2>
          <span className="section-sub">Expandable scientific details</span>
        </div>

        <div className="res-acc">
          {harmful.map((h, i) => (
            <AccordionItem key={`harm-${i}`} title={h?.name || 'Flagged ingredient'} tone="danger" badge="Flagged">
              <div className="res-acc-grid">
                <div className="res-field">
                  <div className="res-label">Why controversial</div>
                  <div className="res-value">{h?.whyControversial || '—'}</div>
                </div>
                <div className="res-field">
                  <div className="res-label">Risks</div>
                  <div className="res-value">{h?.risks || '—'}</div>
                </div>
                <div className="res-field">
                  <div className="res-label">Scientific concerns</div>
                  <div className="res-value">{h?.scientificConcerns || '—'}</div>
                </div>
                <div className="res-field">
                  <div className="res-label">Sensitive users</div>
                  <div className="res-value">{h?.sensitiveUserAdvice || '—'}</div>
                </div>
              </div>
            </AccordionItem>
          ))}

          {ingredients.map((ing, i) => {
            const tone = levelTone(ing?.safetyLevel);
            const badge = ing?.safetyLevel || '—';
            return (
              <AccordionItem key={`ing-${i}`} title={ing?.name || 'Ingredient'} tone={tone} badge={badge}>
                <div className="res-acc-grid">
                  <div className="res-field">
                    <div className="res-label">What it is</div>
                    <div className="res-value">{ing?.whatItIs || '—'}</div>
                  </div>
                  <div className="res-field">
                    <div className="res-label">Purpose</div>
                    <div className="res-value">{ing?.purpose || '—'}</div>
                  </div>
                  <div className="res-field">
                    <div className="res-label">Benefits</div>
                    <div className="res-value">{ing?.benefits || '—'}</div>
                  </div>
                  <div className="res-field">
                    <div className="res-label">Side effects</div>
                    <div className="res-value">{ing?.sideEffects || '—'}</div>
                  </div>
                </div>
              </AccordionItem>
            );
          })}
        </div>
      </div>

      <ProsCons pros={result?.prosAndBenefits} cons={result?.consAndRisks} />

      <Suitability safety={safety} bestFor={result?.bestSuitableFor} avoidFor={result?.shouldAvoid} />

      <ExpertVerdict recommendation={result?.aiExpertRecommendation} verdict={result?.finalVerdict} />

      <div className="res-bottomActions">
        <button className="btn-primary" type="button" onClick={() => navigate('/scan')}>
          <Sparkles size={18} />
          <span>Scan another product</span>
        </button>
      </div>
    </div>
  );
}

