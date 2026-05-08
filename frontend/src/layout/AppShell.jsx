import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home as HomeIcon, ScanLine, Sparkles } from 'lucide-react';
import { useScan } from '../app/scanContext';
import { cn } from '../ui/cn';

function NavItem({ active, icon: Icon, label, onClick }) {
  return (
    <button
      className={cn('nav-item', active && 'is-active')}
      onClick={onClick}
      type="button"
      aria-current={active ? 'page' : undefined}
    >
      <span className="nav-icon">
        <Icon size={20} />
      </span>
      <span className="nav-label">{label}</span>
    </button>
  );
}

function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lastResult } = useScan();
  const path = location.pathname;

  return (
    <div className="bottom-nav-wrap">
      <div className="bottom-nav glass">
        <NavItem active={path === '/'} icon={HomeIcon} label="Home" onClick={() => navigate('/')} />

        <motion.button
          className="nav-scan-fab"
          whileTap={{ scale: 0.98 }}
          whileHover={{ y: -1 }}
          onClick={() => navigate('/scan')}
          type="button"
        >
          <span className="nav-scan-glow" aria-hidden />
          <ScanLine size={20} />
          <span>Scan</span>
        </motion.button>

        <NavItem
          active={path === '/results'}
          icon={Sparkles}
          label="Results"
          onClick={() => navigate(lastResult ? '/results' : '/scan')}
        />
      </div>
    </div>
  );
}

export default function AppShell({ children }) {
  return (
    <div className="app-root">
      <div className="ambient">
        <div className="ambient-blob a1" />
        <div className="ambient-blob a2" />
        <div className="ambient-blob a3" />
        <div className="ambient-grid" />
      </div>

      <div className="app-frame">
        <main className="app-main">
          {children ?? <Outlet />}
          <div className="safe-bottom-pad" />
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

