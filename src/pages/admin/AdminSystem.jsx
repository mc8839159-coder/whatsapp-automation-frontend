import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api';

export default function AdminSystem() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const load = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/admin/system-health`, {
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

  const services = data.services;
  const allOk = Object.values(services).every(s => s.status === 'ok' || s.status === 'configured');

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            System Monitoring
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Santé du système
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Monitoring en temps réel · Auto-refresh 10s
          </p>
        </div>

        {/* Global status */}
        <div className="flex items-center gap-3 px-5 py-3 rounded-xl border"
             style={{
               background: allOk ? 'rgba(34,197,94,.10)' : 'rgba(239,68,68,.10)',
               borderColor: allOk ? 'rgba(34,197,94,.30)' : 'rgba(239,68,68,.30)',
             }}>
          <div className="w-3 h-3 rounded-full animate-pulse"
               style={{
                 background: allOk ? '#22c55e' : '#ef4444',
                 boxShadow: allOk ? '0 0 12px #22c55e' : '0 0 12px #ef4444',
               }}></div>
          <div>
            <p className="text-sm font-bold" style={{ color: allOk ? '#22c55e' : '#ef4444' }}>
              {allOk ? 'Tous les services OK' : 'Problème détecté'}
            </p>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--fg-4)' }}>
              {new Date().toLocaleTimeString('fr-FR')}
            </p>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <ServiceCard
          icon="🗄️"
          name="MySQL Database"
          desc="Base de données principale"
          status={services.database.status}
        />
        <ServiceCard
          icon="🤖"
          name="Ollama Local AI"
          desc="qwen2.5:1.5b · Port 11434"
          status={services.ollama.status}
        />
        <ServiceCard
          icon="☁️"
          name="Groq Cloud AI"
          desc="llama-3.3-70b · Fallback"
          status={services.groq.status}
        />
        <ServiceCard
          icon="💬"
          name="Baileys WhatsApp"
          desc="Multi-tenant sessions · Port 3002"
          status={services.baileys.status}
        />
        <ServiceCard
          icon="📁"
          name="Storage"
          desc="Local file system"
          status={services.storage.status}
        />
        <ServiceCard
          icon="⚡"
          name="API Laravel"
          desc="Backend REST API"
          status="ok"
        />
      </div>

      {/* System info */}
      <div className="rounded-2xl p-6 border"
           style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
        <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--fg-1)' }}>
          ⚙️ Informations système
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <InfoBox label="PHP Version"     value={data.system.php_version}     icon="🐘" />
          <InfoBox label="Laravel"         value={data.system.laravel_version} icon="🔧" />
          <InfoBox label="Environnement"   value={data.system.environment}     icon="🌐" />
          <InfoBox label="Debug Mode"      value={data.system.debug_mode ? 'ON' : 'OFF'} icon="🐛" />
          <InfoBox label="Timezone"        value={data.system.timezone}        icon="🌍" />
          <InfoBox label="Frontend"        value="React 18 + Vite"             icon="⚛️" />
          <InfoBox label="Style"           value="TailwindCSS"                 icon="🎨" />
          <InfoBox label="Charts"          value="Recharts"                    icon="📊" />
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <ActionCard
          icon="🔄"
          title="Recharger services"
          desc="Vérifier l'état actuel"
          onClick={load}
        />
        <ActionCard
          icon="🧹"
          title="Cache clear"
          desc="Vider le cache Laravel"
          onClick={() => alert('💡 Run dans terminal:\nphp artisan cache:clear')}
        />
        <ActionCard
          icon="📊"
          title="Logs viewer"
          desc="Voir les logs récents"
          onClick={() => alert('💡 Logs disponibles dans:\nstorage/logs/laravel.log')}
        />
      </div>
    </div>
  );
}

function ServiceCard({ icon, name, desc, status }) {
  const isOk = status === 'ok' || status === 'configured';
  const isOffline = status === 'offline' || status === 'error';

  return (
    <div className="rounded-2xl p-5 border relative overflow-hidden"
         style={{
           background: 'var(--bg-card)',
           borderColor: isOk ? 'rgba(34,197,94,.30)' : isOffline ? 'rgba(239,68,68,.30)' : 'var(--border-strong)',
         }}>
      {isOk && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full animate-pulse"
             style={{ background: '#22c55e', boxShadow: '0 0 8px #22c55e' }}></div>
      )}
      {isOffline && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full"
             style={{ background: '#ef4444', boxShadow: '0 0 8px #ef4444' }}></div>
      )}

      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
             style={{
               background: isOk
                 ? 'linear-gradient(135deg, rgba(34,197,94,.22), rgba(34,197,94,.04))'
                 : 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
               border: isOk ? '1px solid rgba(34,197,94,.30)' : '1px solid rgba(245,180,65,.30)',
             }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>{name}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--fg-4)' }}>{desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t"
           style={{ borderColor: 'var(--border-strong)' }}>
        <StatusPill status={status} />
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    ok:             { label: '✅ Opérationnel',  bg: 'rgba(34,197,94,.12)', color: '#22c55e' },
    configured:     { label: '✅ Configuré',     bg: 'rgba(34,197,94,.12)', color: '#22c55e' },
    offline:        { label: '⚠️ Hors ligne',    bg: 'rgba(239,68,68,.12)', color: '#ef4444' },
    error:          { label: '❌ Erreur',         bg: 'rgba(239,68,68,.12)', color: '#ef4444' },
    not_configured: { label: '⚙️ Non configuré',  bg: 'rgba(245,158,11,.12)', color: '#f59e0b' },
    unknown:        { label: '❓ Inconnu',        bg: 'rgba(100,116,139,.12)', color: '#64748b' },
  };
  const s = map[status] || map.unknown;

  return (
    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
          style={{ background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

function InfoBox({ label, value, icon }) {
  return (
    <div className="rounded-xl p-3 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">{icon}</span>
        <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--fg-4)' }}>
          {label}
        </p>
      </div>
      <p className="text-sm font-bold font-mono" style={{ color: 'var(--gold-300)' }}>{value}</p>
    </div>
  );
}

function ActionCard({ icon, title, desc, onClick }) {
  return (
    <button onClick={onClick}
            className="rounded-2xl p-4 border text-left transition"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(245,180,65,.30)';
              e.currentTarget.style.background = 'var(--bg-card-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-strong)';
              e.currentTarget.style.background = 'var(--bg-card)';
            }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
             style={{ background: 'rgba(245,180,65,.10)' }}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>{title}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>{desc}</p>
        </div>
      </div>
    </button>
  );
}