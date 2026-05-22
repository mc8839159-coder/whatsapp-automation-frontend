import { useState, useEffect } from 'react';
import {
  getCommandes,
  addCommande,
  updateCommande,
  deleteCommande,
  changeStatusCommande,
} from '../services/api';

const STATUS_LABELS = {
  nouveau:      { label: 'Nouveau',      dot: '#3b82f6', bg: 'rgba(59,130,246,.14)',  color: '#3b82f6' },
  confirme:     { label: 'Confirmé',     dot: '#22c55e', bg: 'rgba(34,197,94,.12)',   color: '#22c55e' },
  en_livraison: { label: 'En livraison', dot: '#f59e0b', bg: 'rgba(245,158,11,.14)',  color: '#f59e0b' },
  livre:        { label: 'Livré',        dot: '#22c55e', bg: 'rgba(34,197,94,.12)',   color: '#22c55e' },
  annule:       { label: 'Annulé',       dot: '#ef4444', bg: 'rgba(239,68,68,.14)',   color: '#ef4444' },
};

export default function Commandes() {
  const [commandes, setCommandes] = useState([]);
  const [stats, setStats]         = useState({});
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm] = useState({
    nom_client: '', telephone: '', adresse: '', ville: '',
    produit_nom: '', quantite: 1, prix_unitaire: '', prix_total: '',
    notes: '', status: 'nouveau',
  });

  useEffect(() => { load(); }, [filterStatus]);

  const load = async () => {
    setLoading(true);
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const res = await getCommandes(params);
      setCommandes(res.data.commandes || []);
      setStats(res.data.stats || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleExport = () => {
    const token = localStorage.getItem('token');
    fetch('http://127.0.0.1:8000/api/commandes/export', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `commandes_${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => alert('Erreur export'));
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      nom_client: '', telephone: '', adresse: '', ville: '',
      produit_nom: '', quantite: 1, prix_unitaire: '', prix_total: '',
      notes: '', status: 'nouveau',
    });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      nom_client: c.nom_client || '', telephone: c.telephone || '',
      adresse: c.adresse || '', ville: c.ville || '',
      produit_nom: c.produit_nom || '', quantite: c.quantite || 1,
      prix_unitaire: c.prix_unitaire || '', prix_total: c.prix_total || '',
      notes: c.notes || '', status: c.status || 'nouveau',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nom_client.trim()) { alert('Nom client requis'); return; }
    try {
      const payload = {
        ...form,
        quantite: parseInt(form.quantite) || 1,
        prix_unitaire: form.prix_unitaire ? parseFloat(form.prix_unitaire) : 0,
        prix_total: form.prix_total ? parseFloat(form.prix_total) : (parseFloat(form.prix_unitaire) || 0) * (parseInt(form.quantite) || 1),
        source: 'manuel',
      };
      if (editing) await updateCommande(editing.id, payload);
      else await addCommande(payload);
      setShowModal(false);
      await load();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    }
  };

  const handleStatusChange = async (id, status) => {
    try { await changeStatusCommande(id, status); await load(); }
    catch (e) { alert('Erreur'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette commande ?')) return;
    try { await deleteCommande(id); await load(); }
    catch (e) { alert('Erreur'); }
  };

  const filtered = commandes.filter(c =>
    (c.nom_client || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.telephone || '').includes(search) ||
    (c.numero_commande || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Commandes
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Gestion des commandes
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Suivez et gérez toutes vos commandes en temps réel
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition border"
            style={{
              background: 'var(--bg-card)',
              borderColor: 'var(--border-strong)',
              color: 'var(--fg-1)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            Exporter
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
            style={{
              background: 'var(--grad-gold)',
              color: '#1a1208',
              boxShadow: 'var(--glow-gold-soft)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Nouvelle commande
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <StatCard icon="📊" label="Total" value={stats.total || 0} highlight />
        <StatCard icon="🆕" label="Nouveau" value={stats.nouveau || 0} />
        <StatCard icon="✅" label="Confirmé" value={stats.confirme || 0} />
        <StatCard icon="📦" label="Livré" value={stats.livre || 0} />
        <StatCard icon="💰" label="Revenue" value={`${stats.revenue || 0} MAD`} />
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl p-4 mb-6 flex flex-wrap gap-3 border"
           style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
        <div className="flex items-center gap-3 rounded-xl px-4 flex-1 min-w-[260px] border h-10"
             style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ color: 'var(--fg-3)' }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher commande, client, téléphone..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--fg-1)' }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'nouveau', 'confirme', 'en_livraison', 'livre', 'annule'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className="px-3 h-10 rounded-xl text-xs font-semibold transition"
              style={{
                background: filterStatus === s ? 'var(--grad-gold)' : 'var(--bg-input)',
                color: filterStatus === s ? '#1a1208' : 'var(--fg-3)',
                boxShadow: filterStatus === s ? 'var(--glow-gold-soft)' : 'none',
              }}
            >
              {s === 'all' ? 'Toutes' : STATUS_LABELS[s]?.label || s}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-16">
          <div className="inline-block w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
          <p className="mt-3 text-sm" style={{ color: 'var(--fg-3)' }}>Chargement...</p>
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="rounded-2xl p-16 text-center border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <div className="text-6xl mb-4">🛒</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--fg-1)' }}>
            {search || filterStatus !== 'all' ? 'Aucune commande trouvée' : 'Aucune commande pour le moment'}
          </h3>
          <p className="text-sm mb-6" style={{ color: 'var(--fg-3)' }}>
            Les commandes apparaîtront ici automatiquement quand l'IA détectera un achat
          </p>
          {!search && filterStatus === 'all' && (
            <button
              onClick={openAdd}
              className="px-6 h-10 rounded-xl text-sm font-semibold transition inline-flex items-center gap-2"
              style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
            >
              + Créer manuellement
            </button>
          )}
        </div>
      )}

      {/* Commandes List */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(c => {
            const status = STATUS_LABELS[c.status] || STATUS_LABELS.nouveau;
            return (
              <div key={c.id}
                   className="rounded-2xl p-5 transition border"
                   style={{
                     background: 'var(--bg-card)',
                     borderColor: 'var(--border-strong)',
                   }}
                   onMouseEnter={(e) => {
                     e.currentTarget.style.borderColor = 'rgba(245,180,65,.30)';
                     e.currentTarget.style.background = 'var(--bg-card-hover)';
                   }}
                   onMouseLeave={(e) => {
                     e.currentTarget.style.borderColor = 'var(--border-strong)';
                     e.currentTarget.style.background = 'var(--bg-card)';
                   }}>

                {/* Header row */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                         style={{
                           background: 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
                           border: '1px solid rgba(245,180,65,.30)',
                         }}>
                      🛒
                    </div>
                    <div>
                      <p className="text-xs font-mono mb-0.5" style={{ color: 'var(--gold-300)' }}>
                        {c.numero_commande}
                      </p>
                      <h4 className="font-bold text-base" style={{ color: 'var(--fg-1)' }}>
                        {c.nom_client}
                      </h4>
                      {c.telephone && (
                        <p className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>
                          📞 {c.telephone}
                        </p>
                      )}
                    </div>
                  </div>

                  <select
                    value={c.status}
                    onChange={e => handleStatusChange(c.id, e.target.value)}
                    className="text-xs px-3 py-2 rounded-lg border font-semibold cursor-pointer"
                    style={{
                      background: status.bg,
                      borderColor: 'transparent',
                      color: status.color,
                    }}
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k} style={{ background: 'var(--bg-card)', color: 'var(--fg-1)' }}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                  {c.produit_nom && (
                    <InfoCell label="Produit" value={c.produit_nom} />
                  )}
                  <InfoCell label="Quantité" value={c.quantite} />
                  <InfoCell label="Total" value={`${c.prix_total || 0} MAD`} gold />
                  {c.adresse && <InfoCell label="Adresse" value={c.adresse} />}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs pt-3 border-t" style={{ borderColor: 'var(--border-strong)' }}>
                  <div className="flex items-center gap-3" style={{ color: 'var(--fg-3)' }}>
                    <span>{c.source === 'whatsapp' ? '💬 WhatsApp' : '✋ Manuel'}</span>
                    <span>•</span>
                    <span>
                      {new Date(c.created_at).toLocaleString('fr-FR', {
                        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {c.telephone && (
                       <a
                        href={`https://wa.me/${c.telephone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg transition text-xs font-medium"
                        style={{
                          background: 'rgba(37,211,102,.12)',
                          color: '#25d366',
                        }}
                      >
                        💬 WhatsApp
                      </a>
                    )}
                    <button
                      onClick={() => openEdit(c)}
                      className="px-3 py-1.5 rounded-lg transition text-xs font-medium"
                      style={{
                        background: 'rgba(245,180,65,.10)',
                        color: 'var(--gold-300)',
                      }}
                    >
                      ✏️ Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="px-3 py-1.5 rounded-lg transition text-xs font-medium"
                      style={{
                        background: 'rgba(239,68,68,.10)',
                        color: '#ef4444',
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
             style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border"
               style={{
                 background: 'var(--bg-elevated)',
                 borderColor: 'var(--border-strong)',
                 boxShadow: 'var(--shadow-lg)',
               }}>
            <div className="px-6 pt-5 pb-4 border-b flex items-center justify-between sticky top-0 z-10"
                 style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
              <h3 className="font-bold text-lg" style={{ color: 'var(--fg-1)' }}>
                {editing ? '✏️ Modifier commande' : '🛒 Nouvelle commande'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-2xl" style={{ color: 'var(--fg-3)' }}>✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Nom client *" value={form.nom_client} onChange={v => setForm({ ...form, nom_client: v })} placeholder="ex: Mohammed" />
                <FormField label="Téléphone" value={form.telephone} onChange={v => setForm({ ...form, telephone: v })} placeholder="0612345678" />
              </div>
              <FormField label="Adresse" value={form.adresse} onChange={v => setForm({ ...form, adresse: v })} placeholder="ex: Casa Maarif" />
              <FormField label="Ville" value={form.ville} onChange={v => setForm({ ...form, ville: v })} placeholder="ex: Casablanca" />
              <FormField label="Produit" value={form.produit_nom} onChange={v => setForm({ ...form, produit_nom: v })} placeholder="ex: Rofix" />

              <div className="grid grid-cols-3 gap-3">
                <FormField label="Quantité" type="number" value={form.quantite} onChange={v => setForm({ ...form, quantite: v })} />
                <FormField label="Prix unitaire" type="number" value={form.prix_unitaire} onChange={v => setForm({ ...form, prix_unitaire: v })} placeholder="0.00" />
                <FormField label="Prix total" type="number" value={form.prix_total} onChange={v => setForm({ ...form, prix_total: v })} placeholder="Auto" />
              </div>

              <div>
                <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>Statut</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none border"
                  style={{
                    background: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--fg-1)',
                  }}
                >
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Notes additionnelles..."
                  rows={3}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none border"
                  style={{
                    background: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--fg-1)',
                  }}
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t flex gap-3 sticky bottom-0"
                 style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition border"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--fg-2)',
                }}
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition"
                style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
              >
                {editing ? 'Enregistrer' : 'Créer'}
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
      <div className="flex items-start justify-between mb-2 relative">
        <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--fg-3)' }}>
          {label}
        </p>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg"
             style={{
               background: 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
               border: '1px solid rgba(245,180,65,.30)',
             }}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-extrabold leading-none relative" style={{ color: 'var(--fg-1)', letterSpacing: '-0.02em' }}>
        {value}
      </p>
    </div>
  );
}

function InfoCell({ label, value, gold }) {
  return (
    <div className="rounded-lg p-3 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--fg-4)' }}>
        {label}
      </p>
      <p className="text-sm font-semibold truncate" style={{ color: gold ? 'var(--gold-300)' : 'var(--fg-1)' }}>
        {value}
      </p>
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