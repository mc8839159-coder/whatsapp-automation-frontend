import { useEffect, useState } from 'react';
import { getClients, addClient, deleteClient } from '../services/api';

export default function Clients({ onSelectClient }) {
  const [clients, setClients] = useState([]);
  const [stats, setStats]     = useState({});
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]       = useState({ nom: '', telephone: '', email: '' });
  const [error, setError]     = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getClients();
      setClients(res.data.clients || res.data || []);
      setStats(res.data.stats || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!form.nom || !form.telephone) {
      setError('Nom et téléphone sont obligatoires');
      return;
    }
    try {
      await addClient(form);
      setForm({ nom: '', telephone: '', email: '' });
      setError('');
      setShowModal(false);
      await load();
    } catch (e) { setError(e.response?.data?.message || 'Erreur'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce client ?')) return;
    await deleteClient(id);
    await load();
  };

  const handleExport = () => {
    const token = localStorage.getItem('token');
    fetch('http://127.0.0.1:8000/api/clients/export', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `clients_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => alert('Erreur export'));
  };

  const filtered = clients.filter(c =>
    (c.nom || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.telephone || '').includes(search)
  );

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Customers
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Gestion des clients
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Gérer vos clients WhatsApp et leads
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
          >
            🔄 Actualiser
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            Export CSV
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
            style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Ajouter client
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard icon="👥" label="Total Clients"   value={stats.total_clients || clients.length} highlight />
        <StatCard icon="🛒" label="Total Commandes" value={stats.total_commandes || 0} />
        <StatCard icon="⭐" label="Clients fidèles" value={stats.avec_commande || 0} />
      </div>

      {/* Search */}
      <div className="rounded-2xl p-4 mb-6 flex items-center justify-between gap-3 border"
           style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
        <div className="flex items-center gap-3 rounded-xl px-4 flex-1 border h-10"
             style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ color: 'var(--fg-3)' }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou téléphone..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--fg-1)' }}
          />
        </div>
        <span className="text-sm" style={{ color: 'var(--fg-3)' }}>
          Affichage <span className="font-bold" style={{ color: 'var(--gold-300)' }}>{filtered.length}</span> sur {clients.length}
        </span>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16">
          <div className="inline-block w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
          <p className="mt-3 text-sm" style={{ color: 'var(--fg-3)' }}>Chargement...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-16 text-center border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--fg-1)' }}>
            {search ? 'Aucun client trouvé' : 'Aucun client pour le moment'}
          </h3>
          <p className="text-sm" style={{ color: 'var(--fg-3)' }}>
            Les clients apparaîtront ici quand ils enverront un message
          </p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <table className="w-full text-sm">
            <thead className="border-b" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-input)' }}>
              <tr>
                {['Client', 'Téléphone', 'Email', 'Messages', 'Commandes', 'Actions'].map((h, i) => (
                  <th key={h} className={`px-5 py-3 font-bold text-[10px] uppercase tracking-wider ${i >= 3 && i < 5 ? 'text-center' : i === 5 ? 'text-right' : 'text-left'}`}
                      style={{ color: 'var(--fg-3)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b last:border-0 transition"
                    style={{ borderColor: 'var(--border-strong)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(245,180,65,.04)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                           style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                        {(c.nom || 'C')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold" style={{ color: 'var(--fg-1)' }}>{c.nom}</p>
                        <p className="text-xs" style={{ color: 'var(--fg-4)' }}>
                          {new Date(c.created_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs" style={{ color: 'var(--fg-2)' }}>
                    📞 {c.telephone}
                  </td>
                  <td className="px-5 py-3" style={{ color: 'var(--fg-3)' }}>{c.email || '—'}</td>
                  <td className="px-5 py-3 text-center">
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1.5"
                          style={{ background: 'rgba(59,130,246,.14)', color: '#3b82f6' }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#3b82f6' }}></span>
                      {c.messages_count ?? 0}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1.5"
                          style={{ background: 'rgba(245,180,65,.10)', color: 'var(--gold-300)' }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--gold-400)' }}></span>
                      {c.commandes_count ?? 0}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2 justify-end">
                      {c.telephone && (
                        <a
                          href={`https://wa.me/${c.telephone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg transition text-xs font-medium"
                          style={{ background: 'rgba(37,211,102,.12)', color: '#25d366' }}
                        >
                          💬
                        </a>
                      )}
                      {onSelectClient && (
                        <button
                          onClick={() => onSelectClient(c)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                          style={{ background: 'rgba(245,180,65,.10)', color: 'var(--gold-300)' }}
                        >
                          Voir
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="px-3 py-1.5 rounded-lg text-xs transition"
                        style={{ background: 'rgba(239,68,68,.10)', color: '#ef4444' }}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Add */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
             style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl w-full max-w-md border"
               style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}>
            <div className="px-6 pt-5 pb-4 border-b flex items-center justify-between"
                 style={{ borderColor: 'var(--border-strong)' }}>
              <h3 className="font-bold text-lg" style={{ color: 'var(--fg-1)' }}>➕ Nouveau client</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl" style={{ color: 'var(--fg-3)' }}>✕</button>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="text-sm rounded-xl px-4 py-3 border"
                     style={{
                       background: 'rgba(239,68,68,.10)',
                       borderColor: 'rgba(239,68,68,.30)',
                       color: '#ef4444',
                     }}>
                  ⚠️ {error}
                </div>
              )}

              <FormField label="Nom *" value={form.nom} onChange={v => setForm({ ...form, nom: v })} placeholder="Nom complet" />
              <FormField label="Téléphone *" value={form.telephone} onChange={v => setForm({ ...form, telephone: v })} placeholder="212612345678" />
              <FormField label="Email" type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="client@email.com" />
            </div>

            <div className="px-6 py-4 border-t flex gap-3"
                 style={{ borderColor: 'var(--border-strong)' }}>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition border"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-2)' }}
              >
                Annuler
              </button>
              <button
                onClick={handleAdd}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition"
                style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
              >
                + Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, highlight }) {
  return (
    <div className="rounded-2xl p-4 relative overflow-hidden border"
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
      <div className="flex items-center gap-3 relative">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
             style={{
               background: 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
               border: '1px solid rgba(245,180,65,.30)',
             }}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-extrabold leading-none" style={{ color: 'var(--fg-1)', letterSpacing: '-0.02em' }}>
            {value}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--fg-3)' }}>{label}</p>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl px-4 py-2.5 text-sm outline-none border transition"
        style={{
          background: 'var(--bg-input)',
          borderColor: 'var(--border-strong)',
          color: 'var(--fg-1)',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--gold-400)';
          e.target.style.boxShadow = '0 0 0 3px rgba(245,180,65,.18)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--border-strong)';
          e.target.style.boxShadow = 'none';
        }}
      />
    </div>
  );
}