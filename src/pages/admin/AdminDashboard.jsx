import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, Cell,
} from 'recharts';

const API = 'http://127.0.0.1:8000/api';

export default function AdminDashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
             style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
      </div>
    );
  }

  if (!data) return null;

  const s = data.stats;
  const d = data.deltas;
  const m = data.this_month;

  const tooltipStyle = {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--border-strong)',
    borderRadius: '12px',
    fontSize: '12px',
    color: 'var(--fg-1)',
  };

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Vue d'ensemble globale
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Console Administrateur
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Business Intelligence · Statistiques globales en temps réel
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
          style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
        >
          🔄 Actualiser
        </button>
      </div>

      {/* KPI Cards (avec deltas) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiCard icon="🏢" label="Entreprises Total" value={s.total_entreprises}   delta={d.entreprises} thisMonth={m.entreprises} suffix="ce mois" highlight />
        <KpiCard icon="🛒" label="Commandes Total"   value={s.total_commandes}     delta={d.commandes}   thisMonth={m.commandes}   suffix="ce mois" />
        <KpiCard icon="💰" label="Revenue Total"     value={`${s.total_revenue} MAD`} delta={d.revenue} thisMonth={`${m.revenue} MAD`} suffix="ce mois" gold />
        <KpiCard icon="👥" label="Clients Total"     value={s.total_clients}       delta={d.clients}     thisMonth={m.clients}     suffix="ce mois" />
      </div>

      {/* Sub stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <SubCard icon="✅" label="Entreprises actives" value={s.entreprises_actives} />
        <SubCard icon="🤖" label="Agents IA actifs"    value={s.agents_actifs} />
        <SubCard icon="📦" label="Produits Total"      value={s.total_produits} />
        <SubCard icon="💬" label="Messages Total"      value={s.total_messages} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

        {/* Chart 30 jours: Entreprises créées */}
        <ChartCard title="📈 Croissance plateforme" subtitle="Entreprises créées" period="30 derniers jours">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.chart_30days || []}>
              <defs>
                <linearGradient id="goldGrad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f5b441" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#f5b441" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-strong)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--fg-4)' }} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--fg-4)' }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="entreprises" stroke="#f5b441" fill="url(#goldGrad1)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Chart 30 jours: Commandes + Clients */}
        <ChartCard title="📊 Activité globale" subtitle="Commandes + Clients" period="30 derniers jours">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.chart_30days || []}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-strong)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--fg-4)' }} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--fg-4)' }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="commandes" stroke="#3b82f6" fill="url(#blueGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="clients"   stroke="#22c55e" fill="url(#greenGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2: Plans distribution + Revenue par secteur */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

        {/* Plans distribution */}
        <ChartCard title="💎 Distribution des plans" subtitle="Répartition Free / Pro / Enterprise">
          <div className="space-y-3 pt-2">
            <PlanBar label="Free"       value={s.plan_free}       total={s.total_entreprises} color="var(--gold-300)" />
            <PlanBar label="Pro"        value={s.plan_pro}        total={s.total_entreprises} color="var(--gold-400)" />
            <PlanBar label="Enterprise" value={s.plan_enterprise} total={s.total_entreprises} color="#22c55e" />
          </div>
          <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--border-strong)' }}>
            <p className="text-xs" style={{ color: 'var(--fg-3)' }}>
              <span style={{ color: 'var(--gold-300)' }}>{s.plan_pro + s.plan_enterprise}</span> entreprises payantes sur {s.total_entreprises} ({Math.round(((s.plan_pro + s.plan_enterprise) / Math.max(s.total_entreprises, 1)) * 100)}%)
            </p>
          </div>
        </ChartCard>

        {/* Revenue par secteur */}
        <ChartCard title="🏆 Revenue par secteur" subtitle="Top secteurs business">
          {!data.revenue_par_secteur || data.revenue_par_secteur.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--fg-3)' }}>
              <p className="text-4xl mb-2 opacity-50">📊</p>
              <p className="text-sm">Aucune donnée</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.revenue_par_secteur} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-strong)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--fg-4)' }} />
                <YAxis type="category" dataKey="sector" tick={{ fontSize: 11, fill: 'var(--fg-2)' }} width={90} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                  {data.revenue_par_secteur.map((_, i) => (
                    <Cell key={i} fill="#f5b441" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Top + Recent Entreprises */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <ChartCard title="🔥 Top Entreprises" subtitle="Par commandes" period="Top 5">
          {!data.top_entreprises || data.top_entreprises.length === 0 ? (
            <Empty>Aucune donnée</Empty>
          ) : (
            <div className="space-y-2">
              {data.top_entreprises.map((e, i) => (
                <div key={e.id} className="rounded-xl p-3 flex items-center justify-between border"
                     style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold"
                         style={{
                           background: i === 0 ? 'var(--grad-gold)' : 'rgba(245,180,65,.15)',
                           color: i === 0 ? '#1a1208' : 'var(--gold-300)',
                         }}>
                      #{i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{e.name}</p>
                      <p className="text-xs" style={{ color: 'var(--fg-4)' }}>
                        {e.sector || 'Autre'} • {e.commandes_count} commandes
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold gold-text">
                      {Math.round(e.commandes_sum_prix_total || 0)} MAD
                    </p>
                    <PlanBadge plan={e.plan} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>

        <ChartCard title="🆕 Nouvelles entreprises" subtitle="Inscriptions récentes" period="5 dernières">
          {!data.recent_entreprises || data.recent_entreprises.length === 0 ? (
            <Empty>Aucune entreprise</Empty>
          ) : (
            <div className="space-y-2">
              {data.recent_entreprises.map(e => (
                <div key={e.id} className="rounded-xl p-3 flex items-center justify-between border"
                     style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                         style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                      {e.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{e.name}</p>
                      <p className="text-xs" style={{ color: 'var(--fg-4)' }}>{e.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PlanBadge plan={e.plan} />
                    <p className="text-[10px] mt-1" style={{ color: 'var(--fg-4)' }}>
                      {new Date(e.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function KpiCard({ icon, label, value, delta, thisMonth, suffix, highlight, gold }) {
  const positive = delta >= 0;
  return (
    <div className="rounded-2xl p-5 relative overflow-hidden border"
         style={{
           background: 'var(--bg-card)',
           borderColor: highlight ? 'rgba(245,180,65,.35)' : 'var(--border-strong)',
           boxShadow: highlight
             ? '0 0 0 1px rgba(245,180,65,.18), 0 0 24px rgba(245,180,65,.18), var(--shadow-md)'
             : 'var(--shadow-md)',
         }}>
      {highlight && (
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(120px 80px at 100% 0%, rgba(245,180,65,.10), transparent 70%)' }}></div>
      )}
      <div className="flex items-start justify-between mb-3 relative">
        <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--fg-3)' }}>
          {label}
        </p>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
             style={{
               background: 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
               border: '1px solid rgba(245,180,65,.30)',
             }}>
          {icon}
        </div>
      </div>
      <p className={`text-3xl font-extrabold leading-none mb-2 relative ${gold ? 'gold-text' : ''}`}
         style={{ color: gold ? undefined : 'var(--fg-1)', letterSpacing: '-0.02em' }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      <div className="flex items-center gap-2 relative">
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
              style={{
                background: positive ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.15)',
                color: positive ? '#22c55e' : '#ef4444',
              }}>
          {positive ? '▲' : '▼'} {Math.abs(delta)}%
        </span>
        <span className="text-[10px]" style={{ color: 'var(--fg-4)' }}>
          {typeof thisMonth === 'number' ? thisMonth : thisMonth} {suffix}
        </span>
      </div>
    </div>
  );
}

function SubCard({ icon, label, value }) {
  return (
    <div className="rounded-xl p-4 border"
         style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
             style={{ background: 'var(--bg-input)' }}>
          {icon}
        </div>
        <div>
          <p className="text-xl font-bold" style={{ color: 'var(--fg-1)' }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          <p className="text-xs" style={{ color: 'var(--fg-3)' }}>{label}</p>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, period, children }) {
  return (
    <div className="rounded-2xl p-5 border"
         style={{
           background: 'var(--bg-card)',
           borderColor: 'var(--border-strong)',
           boxShadow: 'var(--shadow-md)',
         }}>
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
  );
}

function PlanBar({ label, value, total, color }) {
  const percent = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-bold" style={{ color: 'var(--fg-1)' }}>{label}</span>
        <span className="text-xs" style={{ color: 'var(--fg-3)' }}>
          {value} ({Math.round(percent)}%)
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-input)' }}>
        <div className="h-full rounded-full transition-all"
             style={{ width: `${percent}%`, background: color }}></div>
      </div>
    </div>
  );
}

function PlanBadge({ plan }) {
  if (plan === 'enterprise') {
    return (
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
            style={{ background: 'rgba(34,197,94,.15)', color: '#22c55e' }}>
        Enterprise
      </span>
    );
  }
  if (plan === 'pro') {
    return (
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
            style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
        Pro
      </span>
    );
  }
  return (
    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border"
          style={{ background: 'rgba(245,180,65,.08)', color: 'var(--gold-300)', borderColor: 'rgba(245,180,65,.30)' }}>
      Free
    </span>
  );
}

function Empty({ children }) {
  return (
    <div className="text-center py-12" style={{ color: 'var(--fg-3)' }}>
      <p className="text-4xl mb-2 opacity-50">📊</p>
      <p className="text-sm">{children}</p>
    </div>
  );
}