import { useState, useEffect, useRef } from 'react';
import Login from './Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Messages from './pages/Messages';
import Automation from './pages/Automation';
import AgentsIA from './pages/AgentsIA';
import Produits from './pages/Produits';
import Commandes from './pages/Commandes';
import WhatsAppProfiles from './pages/WhatsAppProfiles';
import WhatsAppWeb from './pages/WhatsAppWeb';
import { getClients } from './services/api';

// === SVG Icons (Lucide-style) ===
const Icon = ({ name, size = 18 }) => {
  const icons = {
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></>,
    whatsapp:  <><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></>,
    chat:      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>,
    bot:       <path d="M12 3l1.6 4 4 .4-3 2.9.9 4.1L12 12l-3.5 2.4.9-4.1-3-2.9 4-.4z"/>,
    products:  <><path d="m21 8-9 5-9-5 9-5z"/><path d="m3 8 9 5 9-5M3 14l9 5 9-5"/></>,
    orders:    <><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.5 12h12l2-9H6"/></>,
    clients:   <><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a4 4 0 0 1 0-8M22 21a7 7 0 0 0-5-6.7"/></>,
    settings:  <path d="m12 2 9 4v6c0 5-3.5 9-9 10-5.5-1-9-5-9-10V6z"/>,
    logout:    <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    bell:      <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></>,
    chevron:   <path d="m6 9 6 6 6-6"/>,
    bolt:      <path d="M13 2 4 14h7l-1 8 9-12h-7z"/>,
    building:  <><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/></>,
    billing:   <><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

const NAV = [
  { key: 'dashboard',  label: 'Tableau de bord',  icon: 'dashboard' },
  { key: 'whatsapp',   label: 'Profils WhatsApp', icon: 'whatsapp', highlight: true },
  { key: 'whatsappweb',label: 'WhatsApp Web',     icon: 'chat' },
  { key: 'agentsia',   label: 'Agent IA',         icon: 'bot' },
  { key: 'produits',   label: 'Produits',         icon: 'products' },
  { key: 'commandes',  label: 'Commandes',        icon: 'orders' },
  { key: 'clients',    label: 'Clients',          icon: 'clients' },
];

function ClientSidebar({ selectedId, onSelect }) {
  const [clients, setClients] = useState([]);
  useEffect(() => {
    getClients().then(r => setClients(r.data.clients || r.data || []));
  }, []);
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] px-4 py-3 text-[var(--fg-4)]">
        Conversations
      </p>
      {clients.map(c => (
        <button key={c.id} onClick={() => onSelect(c)}
          className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-[var(--border-strong)] transition ${
            selectedId === c.id ? 'bg-[var(--gold-400)]/10 border-l-2 border-l-[var(--gold-400)]' : 'hover:bg-[var(--gold-400)]/5'
          }`}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
               style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
            {c.nom[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate text-[var(--fg-1)]">{c.nom}</p>
            <p className="text-xs truncate text-[var(--fg-4)]">{c.telephone}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [auth, setAuth]                     = useState(null);
  const [page, setPage]                     = useState('dashboard');
  const [selectedClient, setSelectedClient] = useState(null);
  const [currentUser, setCurrentUser]       = useState(null);
  const [userMenu, setUserMenu]             = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    const user  = localStorage.getItem('user');
    if (token && role) { setAuth(role); if (user) setCurrentUser(JSON.parse(user)); }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogin  = (role, user) => { setAuth(role); setCurrentUser(user); setPage('dashboard'); };
  const handleLogout = () => { localStorage.clear(); setAuth(null); setCurrentUser(null); };
  const handleSelectClient = (client) => { setSelectedClient(client); setPage('messages'); };

  if (!auth) return <Login onLogin={handleLogin} />;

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
        <div className="px-4 py-6 border-b border-[var(--border-strong)] flex items-center justify-center overflow-hidden">
          <img
            src="/logo.png"
            alt="ChatFlow AI"
            style={{
              width: '110%',
              maxWidth: '240px',
              height: 'auto',
              transform: 'scale(1.15)',
              mixBlendMode: 'screen',
              filter: 'contrast(1.1) brightness(1.05)',
            }}
          />
        </div>
        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--fg-4)] px-3 mb-2">
            Menu Principal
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
              {(currentUser?.name || 'U')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold truncate text-[var(--fg-1)]">{currentUser?.name || 'Mon compte'}</p>
              <p className="text-xs truncate text-[var(--fg-4)]">{currentUser?.email || ''}</p>
            </div>
            <div className={`text-[var(--fg-3)] transition-transform ${userMenu ? 'rotate-180' : ''}`}>
              <Icon name="chevron" size={16} />
            </div>
          </button>

          {userMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl shadow-2xl overflow-hidden z-50 border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <div className="p-3 border-b border-[var(--border-strong)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                       style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                    {(currentUser?.name || 'U')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate text-[var(--fg-1)]">{currentUser?.name}</p>
                    <p className="text-xs truncate text-[var(--fg-4)]">{currentUser?.email}</p>
                  </div>
                </div>
              </div>
              <div className="p-1">
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--fg-3)] hover:bg-[var(--gold-400)]/5 hover:text-[var(--gold-200)] transition">
                  <Icon name="building" size={16} />
                  <span>Organisation</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--fg-3)] hover:bg-[var(--gold-400)]/5 hover:text-[var(--gold-200)] transition">
                  <Icon name="settings" size={16} />
                  <span>Paramètres</span>
                </button>
              </div>
              <div className="p-1 border-t border-[var(--border-strong)]">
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
            <button className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm transition border"
                    style={{
                      background: 'var(--bg-card)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--fg-2)',
                    }}>
              <Icon name="building" size={16} />
              <span className="font-medium text-[var(--fg-1)]">{currentUser?.name || 'Organisation'}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider"
                    style={{
                      background: currentUser?.plan === 'pro' ? 'var(--grad-gold)' : 'rgba(245,180,65,.08)',
                      color: currentUser?.plan === 'pro' ? '#1a1208' : 'var(--gold-300)',
                      border: currentUser?.plan === 'pro' ? 'none' : '1px solid rgba(245,180,65,.30)',
                    }}>
                {currentUser?.plan === 'pro' ? 'Pro' : 'Free'}
              </span>
              <Icon name="chevron" size={14} />
            </button>

            <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition"
                    style={{
                      background: 'var(--grad-gold)',
                      color: '#1a1208',
                      boxShadow: 'var(--glow-gold-soft)',
                    }}>
              <Icon name="billing" size={16} />
              <span>Billing</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl px-3 py-2 border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <span style={{ color: 'var(--gold-400)' }}><Icon name="bolt" size={14} /></span>
              <span className="text-xs text-[var(--fg-3)] font-medium">0 Tokens IA</span>
            </div>

            <button className="w-10 h-10 rounded-xl flex items-center justify-center border text-[var(--fg-3)] hover:text-[var(--gold-300)] hover:bg-[var(--gold-400)]/5 transition relative"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <Icon name="bell" size={16} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500"></span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-hidden" style={{ background: 'var(--bg-base)' }}>
          {page === 'dashboard'   && <div className="h-full overflow-y-auto"><Dashboard dark={true} /></div>}
          {page === 'whatsapp'    && <div className="h-full overflow-hidden"><WhatsAppProfiles /></div>}
          {page === 'whatsappweb' && <div className="h-full overflow-hidden"><WhatsAppWeb /></div>}
          {page === 'clients'     && <div className="h-full overflow-y-auto"><Clients onSelectClient={handleSelectClient} dark={true} /></div>}
          {page === 'messages'    && (
            <div className="flex h-full">
              <div className="w-64 border-r border-[var(--border-strong)] overflow-y-auto"
                   style={{ background: 'var(--bg-elevated)' }}>
                <ClientSidebar selectedId={selectedClient?.id} onSelect={setSelectedClient} />
              </div>
              <div className="flex-1"><Messages client={selectedClient} dark={true} /></div>
            </div>
          )}
          {page === 'automation'  && <div className="h-full overflow-y-auto"><Automation dark={true} /></div>}
          {page === 'agentsia'    && <div className="h-full overflow-y-auto"><AgentsIA dark={true} /></div>}
          {page === 'produits'    && <div className="h-full overflow-y-auto"><Produits dark={true} /></div>}
          {page === 'commandes'   && <div className="h-full overflow-y-auto"><Commandes dark={true} /></div>}
        </main>
      </div>
    </div>
  );
}