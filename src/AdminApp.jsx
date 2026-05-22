import { useState, useEffect, useRef } from 'react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEntreprises from './pages/admin/AdminEntreprises';
import AdminSystem from './pages/admin/AdminSystem';
import AdminAdmins from './pages/admin/AdminAdmins';
import AdminSettings from './pages/admin/AdminSettings';

// === SVG Icons ===
const Icon = ({ name, size = 18 }) => {
  const icons = {
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></>,
    building:  <><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/></>,
    shield:    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
    logout:    <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    chevron:   <path d="m6 9 6 6 6-6"/>,
    server:    <><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></>,
    users:     <><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a4 4 0 0 1 0-8M22 21a7 7 0 0 0-5-6.7"/></>,
    settings:  <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

const NAV = [
  { key: 'dashboard',   label: 'Vue d\'ensemble', icon: 'dashboard' },
  { key: 'entreprises', label: 'Entreprises',    icon: 'building' },
  { key: 'system',      label: 'Système',        icon: 'server' },
  { key: 'admins',      label: 'Administrateurs', icon: 'users' },
  { key: 'settings',    label: 'Paramètres',     icon: 'settings' },
];

export default function AdminApp() {
  const [auth, setAuth]               = useState(null);
  const [page, setPage]               = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(null);
  const [userMenu, setUserMenu]       = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    const user  = localStorage.getItem('user');
    if (token && role === 'admin') {
      setAuth(role);
      if (user) setCurrentUser(JSON.parse(user));
    }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogin = (role, user) => {
    if (role !== 'admin') {
      alert('Accès refusé. Réservé aux administrateurs.');
      localStorage.clear();
      return;
    }
    setAuth(role);
    setCurrentUser(user);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.clear();
    setAuth(null);
    setCurrentUser(null);
    window.location.href = '/admin';
  };

  if (!auth) return <AdminLogin onLogin={handleLogin} />;

  return (
    <div style={{
      display: 'flex', height: '100vh', overflow: 'hidden',
      background: 'var(--grad-canvas)', color: 'var(--fg-1)',
      fontFamily: 'var(--font-sans)',
    }}>

      {/* ============ SIDEBAR ============ */}
      <aside className="w-64 flex flex-col border-r border-[var(--border-strong)]"
             style={{ background: 'var(--bg-elevated)' }}>

        {/* Logo */}
        <div className="px-5 py-5 border-b border-[var(--border-strong)]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                 style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
              <Icon name="shield" size={24} />
            </div>
            <div>
              <div className="font-extrabold text-lg leading-none">
                <span className="text-white">Admin</span>
                <span className="gold-text"> Panel</span>
              </div>
              <p className="text-[10px] mt-1 tracking-widest uppercase" style={{ color: 'var(--fg-4)' }}>
                ChatFlow AI
              </p>
            </div>
          </div>
        </div>

        {/* Admin Badge */}
        <div className="px-3 py-3 border-b border-[var(--border-strong)]">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
               style={{ background: 'rgba(239,68,68,.10)', border: '1px solid rgba(239,68,68,.30)' }}>
            <Icon name="shield" size={14} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#ef4444' }}>
              Mode Admin
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--fg-4)] px-3 mb-2">
            Administration
          </p>
          {NAV.map(n => {
            const active = page === n.key;
            return (
              <button key={n.key} onClick={() => setPage(n.key)}
                className="w-full flex items-center gap-3 px-3 h-[38px] rounded-[10px] text-sm font-medium transition relative"
                style={{
                  background: active
                    ? 'linear-gradient(90deg, rgba(245,180,65,.18), rgba(245,180,65,.02))'
                    : 'transparent',
                  color: active ? 'var(--gold-300)' : 'var(--fg-3)',
                  boxShadow: active ? 'inset 2px 0 0 var(--gold-400)' : 'none',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'rgba(245,180,65,.05)';
                    e.currentTarget.style.color = 'var(--gold-200)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--fg-3)';
                  }
                }}>
                <Icon name={n.icon} />
                <span>{n.label}</span>
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full"
                        style={{ background: 'var(--gold-400)', boxShadow: '0 0 8px var(--gold-400)' }}>
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User dropdown */}
        <div className="p-3 border-t border-[var(--border-strong)] relative" ref={menuRef}>
          <button onClick={() => setUserMenu(!userMenu)}
            className="w-full flex items-center gap-3 p-2 rounded-lg transition hover:bg-[var(--gold-400)]/5">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                 style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
              {(currentUser?.name || 'A')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold truncate text-[var(--fg-1)]">{currentUser?.name || 'Admin'}</p>
              <p className="text-xs truncate text-[var(--fg-4)]">{currentUser?.email || ''}</p>
            </div>
            <div className={`text-[var(--fg-3)] transition-transform ${userMenu ? 'rotate-180' : ''}`}>
              <Icon name="chevron" size={16} />
            </div>
          </button>

          {userMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl shadow-2xl overflow-hidden z-50 border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <div className="p-1">
                <button onClick={() => { setPage('settings'); setUserMenu(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--fg-3)] hover:bg-[var(--gold-400)]/5 hover:text-[var(--gold-200)] transition">
                  <Icon name="settings" size={16} />
                  <span>Paramètres</span>
                </button>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition">
                  <Icon name="logout" size={16} />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ============ MAIN ============ */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className="h-16 border-b border-[var(--border-strong)] flex items-center justify-between px-6 flex-shrink-0"
                style={{ background: 'var(--bg-elevated)' }}>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full inline-flex items-center gap-2"
                  style={{
                    background: 'rgba(239,68,68,.12)',
                    color: '#ef4444',
                    border: '1px solid rgba(239,68,68,.30)',
                  }}>
              🛡 Console Administrateur
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a href="/" className="text-xs px-3 py-1.5 rounded-lg transition border"
               style={{
                 background: 'var(--bg-card)',
                 borderColor: 'var(--border-strong)',
                 color: 'var(--fg-3)',
               }}>
              ← Vue entreprise
            </a>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-hidden" style={{ background: 'var(--bg-base)' }}>
          {page === 'dashboard'   && <div className="h-full overflow-y-auto"><AdminDashboard /></div>}
          {page === 'entreprises' && <div className="h-full overflow-y-auto"><AdminEntreprises /></div>}
          {page === 'system'      && <div className="h-full overflow-y-auto"><AdminSystem /></div>}
          {page === 'admins'      && <div className="h-full overflow-y-auto"><AdminAdmins /></div>}
          {page === 'settings'    && <div className="h-full overflow-y-auto"><AdminSettings currentUser={currentUser} /></div>}
        </main>
      </div>
    </div>
  );
}