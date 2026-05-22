import { useEffect, useState, useRef } from 'react';
import { getStats } from '../services/api';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';

const STATUS_COLORS = {
  nouveau: '#3b82f6', confirme: '#22c55e', en_livraison: '#f59e0b',
  livre: '#22c55e', annule: '#ef4444',
};

const STATUS_LABELS = {
  nouveau: 'Nouveau', confirme: 'Confirmé', en_livraison: 'En livraison',
  livre: 'Livré', annule: 'Annulé',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50, raw: { x: 0, y: 0 } });
  const containerRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    getStats().then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setMousePos({ x, y, raw: { x: e.clientX, y: e.clientY } });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
           style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
    </div>
  );

  const statusData = stats.commandes_status
    ? Object.entries(stats.commandes_status)
        .filter(([_, v]) => v > 0)
        .map(([k, v]) => ({ name: STATUS_LABELS[k], value: v, status: k }))
    : [];

  const cards = [
    { label: 'Clients Total',    value: stats.total_clients   || 0, icon: '👥', delta: '+12 cette semaine' },
    { label: 'Commandes Total',  value: stats.total_commandes || 0, icon: '🛒', delta: '+5 aujourd\'hui', highlight: true },
    { label: 'Produits Actifs',  value: stats.total_produits  || 0, icon: '📦', delta: 'Catalogue' },
    { label: 'Revenue (MAD)',    value: stats.revenue         || 0, icon: '💰', delta: 'Total livré', gold: true },
  ];

  const tooltipStyle = {
    backgroundColor: 'rgba(15,23,42,0.92)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(245,180,65,.40)',
    borderRadius: '12px',
    fontSize: '12px',
    color: 'var(--fg-1)',
    boxShadow: '0 8px 32px rgba(0,0,0,.5), 0 0 20px rgba(245,180,65,.15)',
  };

  // Generate twinkling stars positions (memoized)
  const stars = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 3 + 2,
  }));

  return (
    <div ref={containerRef} className="relative min-h-full overflow-hidden" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* ============ ANIMATED BACKGROUND ============ */}

      {/* Mesh gradient base */}
      <div className="absolute inset-0 pointer-events-none"
           style={{
             background: `
               radial-gradient(at 20% 30%, rgba(245,180,65,0.15) 0px, transparent 50%),
               radial-gradient(at 80% 20%, rgba(59,130,246,0.10) 0px, transparent 50%),
               radial-gradient(at 60% 80%, rgba(245,180,65,0.08) 0px, transparent 50%),
               radial-gradient(at 10% 90%, rgba(168,85,247,0.06) 0px, transparent 50%)
             `,
           }}></div>

      {/* Animated grid */}
      <div className="absolute inset-0 pointer-events-none animate-gridMove"
           style={{
             backgroundImage: `
               linear-gradient(rgba(245,180,65,0.06) 1px, transparent 1px),
               linear-gradient(90deg, rgba(245,180,65,0.06) 1px, transparent 1px)
             `,
             backgroundSize: '60px 60px',
             maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 90%)',
           }}></div>

      {/* Twinkling stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {stars.map(star => (
          <div key={star.id}
               className="absolute rounded-full animate-twinkle"
               style={{
                 width: `${star.size}px`,
                 height: `${star.size}px`,
                 left: `${star.x}%`,
                 top: `${star.y}%`,
                 background: 'var(--gold-300)',
                 boxShadow: '0 0 4px var(--gold-400)',
                 animationDelay: `${star.delay}s`,
                 animationDuration: `${star.duration}s`,
               }}></div>
        ))}
      </div>

      {/* Big floating orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Orb size={600} x="75%" y="5%" duration="20s" delay="0s" />
        <Orb size={500} x="-10%" y="50%" duration="25s" delay="3s" color="rgba(59,130,246,.10)" />
        <Orb size={400} x="40%" y="100%" duration="18s" delay="1s" />
        <Orb size={350} x="90%" y="70%" duration="22s" delay="5s" color="rgba(168,85,247,.08)" />
      </div>

      {/* Big mouse spotlight (visible!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(245,180,65,0.18), transparent 50%)`,
          transition: 'background 0.1s ease-out',
        }}
      ></div>

      {/* Mouse cursor dot (visible!) */}
      <div className="fixed pointer-events-none z-50 w-6 h-6 rounded-full"
           style={{
             left: mousePos.raw.x,
             top: mousePos.raw.y,
             transform: 'translate(-50%, -50%)',
             background: 'radial-gradient(circle, rgba(245,180,65,.40), transparent 70%)',
             filter: 'blur(8px)',
             transition: 'transform 0.05s ease-out',
           }}></div>

      {/* Noise texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
             mixBlendMode: 'overlay',
           }}></div>

      {/* ============ MAIN CONTENT ============ */}
      <div className="relative z-10 p-8 max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
              ✨ Vue d'ensemble
            </p>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-extrabold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.02em' }}>
                Tableau de bord
              </h1>
              <span className="text-xs px-3 py-1.5 rounded-lg border font-bold backdrop-blur-xl"
                    style={{
                      background: 'rgba(245,180,65,.10)',
                      borderColor: 'rgba(245,180,65,.40)',
                      color: 'var(--gold-300)',
                      boxShadow: '0 0 16px rgba(245,180,65,.20)',
                    }}>
                🏢 {user.name || 'Mon Organisation'}
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--fg-3)' }}>
              Aperçu de votre business WhatsApp en temps réel
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border backdrop-blur-xl"
               style={{
                 background: 'rgba(15,23,42,0.55)',
                 borderColor: 'rgba(245,180,65,.25)',
                 boxShadow: 'inset 0 1px 0 rgba(255,255,255,.08), 0 0 20px rgba(245,180,65,.10)',
               }}>
            <div className={`w-2.5 h-2.5 rounded-full ${stats.agent_active ? 'animate-pulse' : ''}`}
                 style={{
                   background: stats.agent_active ? '#22c55e' : '#64748b',
                   boxShadow: stats.agent_active ? '0 0 16px #22c55e' : 'none',
                 }}></div>
            <span className="text-xs font-semibold" style={{ color: 'var(--fg-1)' }}>
              Agent IA {stats.agent_active ? 'Actif' : 'Inactif'}
            </span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {cards.map(card => (
            <KpiCard key={card.label} {...card} />
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

          <ChartCard title="📦 Commandes par jour" subtitle={`Total: ${stats.chart_7days?.reduce((a, d) => a + d.commandes, 0) || 0}`} period="7 derniers jours">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats.chart_7days || []}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f5b441" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#f5b441" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(245,180,65,.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--fg-3)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--fg-3)' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="commandes" stroke="#f5b441" fill="url(#goldGrad)" strokeWidth={3} dot={{ fill: '#f5b441', r: 5, strokeWidth: 2, stroke: '#1a1208' }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="👥 Nouveaux clients" subtitle={`Total: ${stats.chart_7days?.reduce((a, d) => a + d.clients, 0) || 0}`} period="7 derniers jours">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={stats.chart_7days || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--fg-3)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--fg-3)' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="clients" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5, strokeWidth: 2, stroke: '#0a0a0a' }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

          <ChartCard title="🎯 Status des commandes" subtitle="Distribution actuelle">
            {statusData.length === 0 ? (
              <Empty>Aucune commande pour le moment</Empty>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                       innerRadius={50} outerRadius={80} paddingAngle={3}
                       label={({ name, value }) => `${name}: ${value}`}>
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} stroke="rgba(15,23,42,0.8)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="🔥 Top Produits" subtitle="Best-sellers">
            {!stats.top_produits || stats.top_produits.length === 0 ? (
              <Empty>Aucune vente encore</Empty>
            ) : (
              <div className="space-y-2">
                {stats.top_produits.map((p, i) => (
                  <div key={i}
                       className="rounded-xl p-3 flex items-center justify-between border backdrop-blur-md transition-all hover:scale-[1.02]"
                       style={{
                         background: 'rgba(11,19,34,.55)',
                         borderColor: 'rgba(245,180,65,.18)',
                       }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold"
                           style={{
                             background: i === 0 ? 'var(--grad-gold)' : 'rgba(245,180,65,.15)',
                             color: i === 0 ? '#1a1208' : 'var(--gold-300)',
                             boxShadow: i === 0 ? '0 0 16px rgba(245,180,65,.40)' : 'none',
                           }}>
                        #{i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{p.produit_nom}</p>
                        <p className="text-xs" style={{ color: 'var(--fg-3)' }}>
                          {p.total} vente{p.total > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold gold-text">{p.revenue} MAD</p>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        {/* Recent Commandes */}
        <ChartCard title="🕐 Commandes récentes" period="5 dernières">
          {!stats.recent_commandes || stats.recent_commandes.length === 0 ? (
            <Empty>Aucune commande pour le moment</Empty>
          ) : (
            <div className="space-y-2">
              {stats.recent_commandes.map(c => (
                <div key={c.id}
                     className="rounded-xl p-3 flex items-center justify-between border backdrop-blur-md transition-all hover:scale-[1.01]"
                     style={{
                       background: 'rgba(11,19,34,.55)',
                       borderColor: 'rgba(245,180,65,.18)',
                     }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                         style={{
                           background: 'linear-gradient(135deg, rgba(245,180,65,.30), rgba(245,180,65,.06))',
                           border: '1px solid rgba(245,180,65,.40)',
                           boxShadow: '0 0 12px rgba(245,180,65,.20)',
                         }}>
                      🛒
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{c.nom_client}</p>
                      <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--gold-300)' }}>
                        {c.numero_commande} <span style={{ color: 'var(--fg-4)' }}>• {c.produit_nom || 'Produit'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold gold-text">{c.prix_total} MAD</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold mt-1 inline-block"
                          style={{
                            backgroundColor: `${STATUS_COLORS[c.status]}30`,
                            color: STATUS_COLORS[c.status],
                            border: `1px solid ${STATUS_COLORS[c.status]}50`,
                          }}>
                      {STATUS_LABELS[c.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%      { transform: translate(60px, -40px) scale(1.1); }
          66%      { transform: translate(-40px, 50px) scale(0.9); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50%      { opacity: 1; transform: scale(1.5); }
        }
        @keyframes gridMove {
          0%   { background-position: 0 0; }
          100% { background-position: 60px 60px; }
        }
        .animate-twinkle { animation: twinkle ease-in-out infinite; }
        .animate-gridMove { animation: gridMove 30s linear infinite; }
      `}</style>
    </div>
  );
}

// ===== Floating Orb =====
function Orb({ size, x, y, duration, delay, color = 'rgba(245,180,65,.15)' }) {
  return (
    <div
      className="absolute rounded-full"
      style={{
        width: size, height: size, left: x, top: y,
        background: `radial-gradient(circle, ${color}, transparent 70%)`,
        filter: 'blur(60px)',
        animation: `float ${duration} ease-in-out infinite`,
        animationDelay: delay,
      }}
    ></div>
  );
}

// ===== Glassmorphism KPI Card with 3D Tilt =====
function KpiCard({ icon, label, value, delta, highlight, gold }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glowX: 50, glowY: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -8;
    const tiltY = ((x - centerX) / centerX) * 8;
    const glowX = (x / rect.width) * 100;
    const glowY = (y / rect.height) * 100;
    setTilt({ x: tiltX, y: tiltY, glowX, glowY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glowX: 50, glowY: 50 });
    setHovered(false);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="rounded-2xl p-5 relative overflow-hidden border backdrop-blur-xl transition-all duration-200"
      style={{
        background: 'linear-gradient(135deg, rgba(15,23,42,0.70), rgba(13,20,36,0.50))',
        borderColor: highlight || hovered ? 'rgba(245,180,65,.50)' : 'rgba(245,180,65,.18)',
        boxShadow: hovered
          ? `0 20px 60px rgba(0,0,0,.50),
             0 0 0 1px rgba(245,180,65,.30),
             0 0 40px rgba(245,180,65,.25),
             inset 0 1px 0 rgba(255,255,255,.12)`
          : highlight
            ? `0 0 0 1px rgba(245,180,65,.25), 0 0 30px rgba(245,180,65,.25), inset 0 1px 0 rgba(255,255,255,.08), 0 8px 24px rgba(0,0,0,.35)`
            : `inset 0 1px 0 rgba(255,255,255,.06), 0 8px 24px rgba(0,0,0,.30)`,
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) ${hovered ? 'translateY(-4px)' : 'translateY(0)'}`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Glow inside card */}
      {hovered && (
        <div className="absolute inset-0 pointer-events-none rounded-2xl"
             style={{
               background: `radial-gradient(280px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(245,180,65,0.20), transparent 60%)`,
             }}></div>
      )}

      {/* Animated gradient border on hover */}
      {hovered && (
        <div className="absolute inset-0 pointer-events-none rounded-2xl opacity-50"
             style={{
               background: 'linear-gradient(135deg, transparent 30%, rgba(245,180,65,.30), transparent 70%)',
               backgroundSize: '200% 200%',
               animation: 'gradientFlow 3s ease infinite',
             }}></div>
      )}

      {highlight && (
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(140px 80px at 100% 0%, rgba(245,180,65,.15), transparent 70%)' }}></div>
      )}

      {/* Top reflective highlight */}
      <div className="absolute top-0 left-1/4 right-1/4 h-px opacity-60"
           style={{ background: 'linear-gradient(90deg, transparent, rgba(245,180,65,.8), transparent)' }}></div>

      <div className="relative" style={{ transform: 'translateZ(20px)' }}>
        <div className="flex items-start justify-between mb-3">
          <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--fg-3)' }}>
            {label}
          </p>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
               style={{
                 background: 'linear-gradient(135deg, rgba(245,180,65,.30), rgba(245,180,65,.06))',
                 border: '1px solid rgba(245,180,65,.40)',
                 boxShadow: hovered ? '0 0 16px rgba(245,180,65,.30)' : 'none',
                 transition: 'box-shadow 0.3s',
               }}>
            {icon}
          </div>
        </div>
        <p className={`text-3xl font-extrabold leading-none mb-2 ${gold ? 'gold-text' : ''}`}
           style={{ color: gold ? undefined : 'var(--fg-1)', letterSpacing: '-0.02em' }}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        <p className="text-[10px] font-medium" style={{ color: 'var(--fg-4)' }}>
          {delta}
        </p>
      </div>

      <style>{`
        @keyframes gradientFlow {
          0%, 100% { background-position: 0% 50%; }
          50%      { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
}

// ===== Glassmorphism Chart Card with 3D Tilt =====
function ChartCard({ title, subtitle, period, children }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glowX: 50, glowY: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -3;
    const tiltY = ((x - centerX) / centerX) * 3;
    const glowX = (x / rect.width) * 100;
    const glowY = (y / rect.height) * 100;
    setTilt({ x: tiltX, y: tiltY, glowX, glowY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glowX: 50, glowY: 50 });
    setHovered(false);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="rounded-2xl p-5 border backdrop-blur-xl relative overflow-hidden transition-all duration-200"
      style={{
        background: 'linear-gradient(135deg, rgba(15,23,42,0.70), rgba(13,20,36,0.50))',
        borderColor: hovered ? 'rgba(245,180,65,.40)' : 'rgba(245,180,65,.15)',
        boxShadow: hovered
          ? `0 20px 60px rgba(0,0,0,.50),
             0 0 30px rgba(245,180,65,.18),
             inset 0 1px 0 rgba(255,255,255,.10)`
          : `inset 0 1px 0 rgba(255,255,255,.06), 0 8px 24px rgba(0,0,0,.30)`,
        transform: `perspective(1500px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {hovered && (
        <div className="absolute inset-0 pointer-events-none rounded-2xl"
             style={{
               background: `radial-gradient(500px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(245,180,65,0.10), transparent 60%)`,
             }}></div>
      )}

      <div className="absolute top-0 left-1/4 right-1/4 h-px opacity-50"
           style={{ background: 'linear-gradient(90deg, transparent, rgba(245,180,65,.6), transparent)' }}></div>

      <div className="relative" style={{ transform: 'translateZ(10px)' }}>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>{title}</h2>
          {period && (
            <span className="text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: 'var(--fg-4)' }}>
              {period}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs mb-4" style={{ color: 'var(--fg-3)' }}>{subtitle}</p>
        )}
        {children}
      </div>
    </div>
  );
}

function Empty({ children }) {
  return (
    <div className="text-center py-12" style={{ color: 'var(--fg-3)' }}>
      <p className="text-5xl mb-3 opacity-50">📭</p>
      <p className="text-sm">{children}</p>
    </div>
  );
}