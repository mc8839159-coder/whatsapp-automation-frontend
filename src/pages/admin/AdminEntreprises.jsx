import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api';

export default function AdminEntreprises() {
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [filter, setFilter]           = useState('all');
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showResetModal, setShowResetModal]   = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(null);
  const [showPlanModal, setShowPlanModal]     = useState(null);

  // Form states
  const [newPassword, setNewPassword]   = useState('');
  const [createForm, setCreateForm]     = useState({
    name: '', email: '', password: '', sector: '', plan: 'free', active: true
  });
  const [details, setDetails]           = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/admin/entreprises`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEntreprises(res.data.entreprises || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleToggle = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/entreprises/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await load();
    } catch (e) { alert('Erreur'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer "${name}" ?\n\nCette action est irréversible.`)) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/admin/entreprises/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await load();
    } catch (e) { alert('Erreur'); }
  };

  const handleCreate = async () => {
    if (!createForm.name || !createForm.email || !createForm.password) {
      alert('Nom, email et mot de passe requis');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/entreprises`, createForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`✅ Entreprise "${createForm.name}" créée!`);
      setShowCreateModal(false);
      setCreateForm({ name: '', email: '', password: '', sector: '', plan: 'free', active: true });
      await load();
    } catch (e) { alert('Erreur: ' + (e.response?.data?.message || e.message)); }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      alert('Min 6 caractères');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/entreprises/${showResetModal.id}/reset-password`, 
        { password: newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ Mot de passe réinitialisé pour ${showResetModal.name}\nNouveau: ${newPassword}`);
      setShowResetModal(null);
      setNewPassword('');
    } catch (e) { alert('Erreur'); }
  };

  const handleChangePlan = async (newPlan) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/entreprises/${showPlanModal.id}/change-plan`,
        { plan: newPlan },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowPlanModal(null);
      await load();
    } catch (e) { alert('Erreur'); }
  };

  const openDetails = async (entreprise) => {
    setShowDetailsModal({ ...entreprise, loading: true });
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/admin/entreprises/${entreprise.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDetails(res.data);
      setShowDetailsModal({ ...entreprise, loading: false });
    } catch (e) { alert('Erreur'); }
  };

  const filtered = entreprises.filter(e => {
    if (search) {
      const s = search.toLowerCase();
      if (!e.name.toLowerCase().includes(s) && !e.email.toLowerCase().includes(s)) return false;
    }
    if (filter === 'active' && !e.active) return false;
    if (filter === 'inactive' && e.active) return false;
    if (filter === 'pro' && e.plan !== 'pro') return false;
    if (filter === 'free' && e.plan === 'pro') return false;
    if (filter === 'enterprise' && e.plan !== 'enterprise') return false;
    return true;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Gestion globale
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Entreprises
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            CRUD complet · {filtered.length} entreprise{filtered.length > 1 ? 's' : ''}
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
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
            style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Nouvelle entreprise
          </button>
        </div>
      </div>

      {/* Filters + Search */}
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
            placeholder="Rechercher par nom ou email..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--fg-1)' }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            { id: 'all',        label: 'Toutes' },
            { id: 'active',     label: '✅ Actives' },
            { id: 'inactive',   label: '⏸ Inactives' },
            { id: 'free',       label: '🆓 Free' },
            { id: 'pro',        label: '⭐ Pro' },
            { id: 'enterprise', label: '💎 Enterprise' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className="px-3 h-10 rounded-xl text-xs font-semibold transition"
              style={
                filter === f.id
                  ? { background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }
                  : { background: 'var(--bg-input)', color: 'var(--fg-3)' }
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading / Empty */}
      {loading ? (
        <div className="text-center py-16">
          <div className="inline-block w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-16 text-center border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <div className="text-6xl mb-4">🏢</div>
          <p className="text-sm" style={{ color: 'var(--fg-3)' }}>Aucune entreprise trouvée</p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <table className="w-full text-sm">
            <thead className="border-b" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-input)' }}>
              <tr>
                {['Entreprise', 'Plan', 'Statut', 'Clients', 'Commandes', 'Produits', 'Actions'].map((h, i) => (
                  <th key={h} className={`px-4 py-3 font-bold text-[10px] uppercase tracking-wider ${i >= 3 && i < 6 ? 'text-center' : i === 6 ? 'text-right' : 'text-left'}`}
                      style={{ color: 'var(--fg-3)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id} className="border-b last:border-0 transition cursor-pointer"
                    style={{ borderColor: 'var(--border-strong)' }}
                    onMouseEnter={(ev) => ev.currentTarget.style.background = 'rgba(245,180,65,.04)'}
                    onMouseLeave={(ev) => ev.currentTarget.style.background = 'transparent'}>
                  <td className="px-4 py-3" onClick={() => openDetails(e)}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                           style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                        {e.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold" style={{ color: 'var(--fg-1)' }}>{e.name}</p>
                        <p className="text-xs" style={{ color: 'var(--fg-4)' }}>{e.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setShowPlanModal(e)}>
                      <PlanBadge plan={e.plan} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge active={e.active} />
                  </td>
                  <td className="px-4 py-3 text-center font-bold" style={{ color: 'var(--fg-1)' }}>
                    {e.clients_count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-center font-bold" style={{ color: 'var(--gold-300)' }}>
                    {e.commandes_count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-center font-bold" style={{ color: 'var(--fg-1)' }}>
                    {e.produits_count ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <ActionBtn onClick={() => openDetails(e)} color="info" title="Détails">👁</ActionBtn>
                      <ActionBtn onClick={() => handleToggle(e.id)} color={e.active ? 'warning' : 'success'} title={e.active ? 'Désactiver' : 'Activer'}>
                        {e.active ? '⏸' : '▶'}
                      </ActionBtn>
                      <ActionBtn onClick={() => setShowResetModal(e)} color="gold" title="Reset password">🔑</ActionBtn>
                      <ActionBtn onClick={() => handleDelete(e.id, e.name)} color="danger" title="Supprimer">🗑</ActionBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ============ CREATE MODAL ============ */}
      {showCreateModal && (
        <Modal onClose={() => setShowCreateModal(false)} title="➕ Nouvelle entreprise">
          <div className="p-6 space-y-4">
            <FormField label="Nom de l'entreprise *" value={createForm.name} onChange={v => setCreateForm({...createForm, name: v})} placeholder="ex: Snack Hassan" />
            <FormField label="Email *" type="email" value={createForm.email} onChange={v => setCreateForm({...createForm, email: v})} placeholder="contact@example.com" />
            <FormField label="Mot de passe *" type="text" value={createForm.password} onChange={v => setCreateForm({...createForm, password: v})} placeholder="Min 6 caractères" />
            
            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>Secteur</label>
              <select value={createForm.sector} onChange={e => setCreateForm({...createForm, sector: e.target.value})}
                      className="w-full rounded-xl px-4 py-2.5 text-sm outline-none border"
                      style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}>
                <option value="">Choisir...</option>
                <option value="restaurant">🍕 Restaurant</option>
                <option value="boutique">👗 Boutique</option>
                <option value="immobilier">🏠 Immobilier</option>
                <option value="sante">⚕️ Santé</option>
                <option value="service">🔧 Service</option>
                <option value="autre">📦 Autre</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>Plan</label>
              <div className="grid grid-cols-3 gap-2">
                {['free', 'pro', 'enterprise'].map(p => (
                  <button key={p} onClick={() => setCreateForm({...createForm, plan: p})}
                          className="px-3 py-2 rounded-lg text-xs font-bold uppercase transition border"
                          style={
                            createForm.plan === p
                              ? { background: 'var(--grad-gold)', color: '#1a1208', borderColor: 'transparent' }
                              : { background: 'var(--bg-input)', color: 'var(--fg-3)', borderColor: 'var(--border-strong)' }
                          }>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: 'var(--border-strong)' }}>
            <button onClick={() => setShowCreateModal(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition border"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-2)' }}>
              Annuler
            </button>
            <button onClick={handleCreate}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition"
                    style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}>
              + Créer entreprise
            </button>
          </div>
        </Modal>
      )}

      {/* ============ RESET PASSWORD MODAL ============ */}
      {showResetModal && (
        <Modal onClose={() => { setShowResetModal(null); setNewPassword(''); }} title="🔑 Réinitialiser mot de passe">
          <div className="p-6">
            <p className="text-xs mb-4" style={{ color: 'var(--fg-3)' }}>
              Pour <span style={{ color: 'var(--gold-300)' }}>{showResetModal.name}</span>
            </p>
            <FormField label="Nouveau mot de passe (min 6)" value={newPassword} onChange={setNewPassword} placeholder="••••••••" />
            <p className="text-[10px] mt-2" style={{ color: 'var(--fg-4)' }}>
              ⚠️ Le nouveau mot de passe sera affiché. Notez-le pour le communiquer.
            </p>
          </div>
          <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: 'var(--border-strong)' }}>
            <button onClick={() => { setShowResetModal(null); setNewPassword(''); }}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition border"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-2)' }}>
              Annuler
            </button>
            <button onClick={handleResetPassword}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition"
                    style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
              Réinitialiser
            </button>
          </div>
        </Modal>
      )}

      {/* ============ CHANGE PLAN MODAL ============ */}
      {showPlanModal && (
        <Modal onClose={() => setShowPlanModal(null)} title="💎 Changer le plan">
          <div className="p-6">
            <p className="text-xs mb-4" style={{ color: 'var(--fg-3)' }}>
              Pour <span style={{ color: 'var(--gold-300)' }}>{showPlanModal.name}</span> · Actuel: <PlanBadge plan={showPlanModal.plan} />
            </p>
            <div className="space-y-2">
              {[
                { id: 'free',       icon: '🆓', label: 'Free',       desc: 'Gratuit, fonctionnalités limitées' },
                { id: 'pro',        icon: '⭐', label: 'Pro',        desc: 'Plan standard, toutes features' },
                { id: 'enterprise', icon: '💎', label: 'Enterprise', desc: 'Plan premium, support prioritaire' },
              ].map(p => (
                <button key={p.id} onClick={() => handleChangePlan(p.id)}
                        disabled={p.id === showPlanModal.plan}
                        className="w-full text-left p-4 rounded-xl border transition disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: p.id === showPlanModal.plan ? 'rgba(245,180,65,.10)' : 'var(--bg-input)',
                          borderColor: p.id === showPlanModal.plan ? 'var(--gold-400)' : 'var(--border-strong)',
                        }}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{p.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-bold uppercase" style={{ color: 'var(--fg-1)' }}>{p.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>{p.desc}</p>
                    </div>
                    {p.id === showPlanModal.plan && (
                      <span className="text-xs font-bold" style={{ color: 'var(--gold-300)' }}>✓ Actuel</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* ============ DETAILS MODAL ============ */}
      {showDetailsModal && !showDetailsModal.loading && details && (
        <Modal onClose={() => { setShowDetailsModal(null); setDetails(null); }} title="" wide>
          <DetailsContent entreprise={showDetailsModal} details={details} />
        </Modal>
      )}
    </div>
  );
}

// ===== Components =====

function ActionBtn({ onClick, color, title, children }) {
  const colors = {
    info:    { bg: 'rgba(59,130,246,.10)', text: '#3b82f6' },
    success: { bg: 'rgba(34,197,94,.10)', text: '#22c55e' },
    warning: { bg: 'rgba(245,158,11,.10)', text: '#f59e0b' },
    gold:    { bg: 'rgba(245,180,65,.10)', text: 'var(--gold-300)' },
    danger:  { bg: 'rgba(239,68,68,.10)', text: '#ef4444' },
  };
  const c = colors[color] || colors.gold;

  return (
    <button onClick={onClick} title={title}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition"
            style={{ background: c.bg, color: c.text }}>
      {children}
    </button>
  );
}

function PlanBadge({ plan }) {
  if (plan === 'enterprise') {
    return (
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
            style={{ background: 'rgba(34,197,94,.15)', color: '#22c55e' }}>
        💎 Enterprise
      </span>
    );
  }
  if (plan === 'pro') {
    return (
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full"
            style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
        ⭐ Pro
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

function StatusBadge({ active }) {
  return (
    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full inline-flex items-center gap-1.5"
          style={{
            background: active ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)',
            color: active ? '#22c55e' : '#ef4444',
          }}>
      <span className="w-1.5 h-1.5 rounded-full"
            style={{ background: active ? '#22c55e' : '#ef4444' }}></span>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function Modal({ children, onClose, title, wide }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className={`rounded-2xl w-full max-h-[90vh] overflow-y-auto border ${wide ? 'max-w-4xl' : 'max-w-md'}`}
           style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}>
        {title && (
          <div className="px-6 pt-5 pb-4 border-b flex items-center justify-between"
               style={{ borderColor: 'var(--border-strong)' }}>
            <h3 className="font-bold text-lg" style={{ color: 'var(--fg-1)' }}>{title}</h3>
            <button onClick={onClose} className="text-2xl" style={{ color: 'var(--fg-3)' }}>✕</button>
          </div>
        )}
        {children}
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
        style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
        onFocus={(e) => { e.target.style.borderColor = 'var(--gold-400)'; e.target.style.boxShadow = '0 0 0 3px rgba(245,180,65,.18)'; }}
        onBlur={(e) => { e.target.style.borderColor = 'var(--border-strong)'; e.target.style.boxShadow = 'none'; }}
      />
    </div>
  );
}

function DetailsContent({ entreprise, details }) {
  const e = details.entreprise;
  return (
    <div>
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b" style={{ borderColor: 'var(--border-strong)' }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
               style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}>
            {e.name[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--fg-1)' }}>{e.name}</h2>
            <p className="text-sm" style={{ color: 'var(--fg-3)' }}>{e.email}</p>
            <div className="flex gap-2 mt-2">
              <PlanBadge plan={e.plan} />
              <StatusBadge active={e.active} />
              {e.agent_active && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full inline-flex items-center gap-1.5"
                      style={{ background: 'rgba(34,197,94,.12)', color: '#22c55e' }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#22c55e' }}></span>
                  🤖 Agent IA Actif
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatBox icon="👥" label="Clients"     value={e.clients_count} />
        <StatBox icon="🛒" label="Commandes"   value={e.commandes_count} />
        <StatBox icon="📦" label="Produits"    value={e.produits_count} />
        <StatBox icon="💰" label="Revenue MAD" value={details.revenue} gold />
      </div>

      {/* Info détaillée */}
      <div className="px-6 pb-6 grid grid-cols-2 gap-4">
        <InfoCell label="Secteur"   value={e.sector || 'Non défini'} />
        <InfoCell label="WhatsApp"  value={e.whatsapp_number || 'Non connecté'} />
        <InfoCell label="Ton voix"  value={e.ton_voix || 'Amical'} />
        <InfoCell label="Langue IA" value={e.langue_ia || 'Auto'} />
        <InfoCell label="Créé le"   value={new Date(e.created_at).toLocaleDateString('fr-FR')} />
        <InfoCell label="Modifié"   value={new Date(e.updated_at).toLocaleDateString('fr-FR')} />
      </div>

      {/* Top produits */}
      {details.top_produits && details.top_produits.length > 0 && (
        <div className="px-6 pb-6">
          <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--fg-1)' }}>🔥 Top Produits</h3>
          <div className="space-y-2">
            {details.top_produits.map((p, i) => (
              <div key={i} className="rounded-xl p-3 flex items-center justify-between border"
                   style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                       style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                    #{i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{p.produit_nom}</p>
                    <p className="text-xs" style={{ color: 'var(--fg-4)' }}>{p.total} ventes</p>
                  </div>
                </div>
                <p className="text-sm font-bold gold-text">{Math.round(p.revenue || 0)} MAD</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent commandes */}
      {details.recent_commandes && details.recent_commandes.length > 0 && (
        <div className="px-6 pb-6">
          <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--fg-1)' }}>🛒 Commandes récentes</h3>
          <div className="space-y-2">
            {details.recent_commandes.slice(0, 5).map(c => (
              <div key={c.id} className="rounded-xl p-3 flex items-center justify-between border"
                   style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{c.nom_client}</p>
                  <p className="text-xs font-mono" style={{ color: 'var(--gold-300)' }}>
                    {c.numero_commande} • {c.produit_nom}
                  </p>
                </div>
                <p className="text-sm font-bold gold-text">{c.prix_total} MAD</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ icon, label, value, gold }) {
  return (
    <div className="rounded-xl p-4 border"
         style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
             style={{ background: 'var(--bg-input)' }}>
          {icon}
        </div>
        <div>
          <p className={`text-xl font-extrabold ${gold ? 'gold-text' : ''}`}
             style={{ color: gold ? undefined : 'var(--fg-1)' }}>
            {value}
          </p>
          <p className="text-[10px]" style={{ color: 'var(--fg-3)' }}>{label}</p>
        </div>
      </div>
    </div>
  );
}

function InfoCell({ label, value }) {
  return (
    <div className="rounded-xl p-3 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <p className="text-[10px] uppercase tracking-wider mb-1 font-bold" style={{ color: 'var(--fg-4)' }}>
        {label}
      </p>
      <p className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>{value}</p>
    </div>
  );
}