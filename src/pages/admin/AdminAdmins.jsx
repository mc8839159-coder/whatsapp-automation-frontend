import { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api';

export default function AdminAdmins() {
  const [admins, setAdmins]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm]           = useState({ name: '', email: '', password: '' });

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API}/admin/admins`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdmins(res.data.admins || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) {
      alert('Tous les champs sont requis');
      return;
    }
    if (form.password.length < 6) {
      alert('Mot de passe min 6 caractères');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/admins`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`✅ Admin "${form.name}" créé!`);
      setShowCreateModal(false);
      setForm({ name: '', email: '', password: '' });
      await load();
    } catch (e) { alert('Erreur: ' + (e.response?.data?.message || e.message)); }
  };

  const handleDelete = async (id, name) => {
    if (admins.length <= 1) {
      alert('Impossible de supprimer le dernier admin');
      return;
    }
    if (id === currentUser.id) {
      alert('Vous ne pouvez pas vous supprimer vous-même');
      return;
    }
    if (!confirm(`Supprimer admin "${name}" ?`)) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/admin/admins/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await load();
    } catch (e) { alert('Erreur: ' + (e.response?.data?.message || e.message)); }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Gestion des accès
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Administrateurs
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            {admins.length} administrateur{admins.length > 1 ? 's' : ''} actif{admins.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
          style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Nouvel admin
        </button>
      </div>

      {/* Warning card */}
      <div className="rounded-2xl p-4 mb-6 border flex items-start gap-3"
           style={{
             background: 'rgba(239,68,68,.08)',
             borderColor: 'rgba(239,68,68,.30)',
           }}>
        <span className="text-2xl">⚠️</span>
        <div>
          <p className="text-sm font-bold mb-1" style={{ color: '#ef4444' }}>Accès privilégié</p>
          <p className="text-xs" style={{ color: 'var(--fg-3)' }}>
            Les administrateurs ont accès complet à toutes les entreprises, données et fonctionnalités de la plateforme. Soyez prudent en ajoutant de nouveaux administrateurs.
          </p>
        </div>
      </div>

      {/* Admins List */}
      {loading ? (
        <div className="text-center py-16">
          <div className="inline-block w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
        </div>
      ) : (
        <div className="space-y-3">
          {admins.map(admin => {
            const isMe = admin.id === currentUser.id;
            return (
              <div key={admin.id}
                   className="rounded-2xl p-4 border flex items-center justify-between transition"
                   style={{
                     background: 'var(--bg-card)',
                     borderColor: isMe ? 'rgba(245,180,65,.35)' : 'var(--border-strong)',
                     boxShadow: isMe ? 'var(--glow-gold-soft)' : 'none',
                   }}>
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold relative"
                       style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                    {admin.name[0].toUpperCase()}
                    {isMe && (
                      <span className="absolute -bottom-1 -right-1 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                            style={{ background: '#22c55e', color: '#0a0a0a' }}>
                        Vous
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-base font-bold" style={{ color: 'var(--fg-1)' }}>{admin.name}</p>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444' }}>
                        🛡 Admin
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--fg-3)' }}>{admin.email}</p>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--fg-4)' }}>
                      Créé le {new Date(admin.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {isMe ? (
                    <span className="px-3 py-1.5 rounded-lg text-xs font-medium"
                          style={{ background: 'rgba(245,180,65,.10)', color: 'var(--gold-300)' }}>
                      Votre compte
                    </span>
                  ) : (
                    <button onClick={() => handleDelete(admin.id, admin.name)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition"
                            style={{ background: 'rgba(239,68,68,.10)', color: '#ef4444' }}
                            title="Supprimer">
                      🗑 Supprimer
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
             style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl w-full max-w-md border"
               style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}>

            <div className="px-6 pt-5 pb-4 border-b flex items-center justify-between"
                 style={{ borderColor: 'var(--border-strong)' }}>
              <h3 className="font-bold text-lg" style={{ color: 'var(--fg-1)' }}>
                ➕ Nouvel administrateur
              </h3>
              <button onClick={() => setShowCreateModal(false)}
                      className="text-2xl" style={{ color: 'var(--fg-3)' }}>✕</button>
            </div>

            <div className="p-6 space-y-4">
              <FormField label="Nom *" value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Ex: John Doe" />
              <FormField label="Email *" type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="admin@example.com" />
              <FormField label="Mot de passe *" value={form.password} onChange={v => setForm({ ...form, password: v })} placeholder="Min 6 caractères" />

              <div className="rounded-xl p-3 border flex items-start gap-2"
                   style={{ background: 'rgba(245,180,65,.06)', borderColor: 'rgba(245,180,65,.30)' }}>
                <span className="text-sm">💡</span>
                <p className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
                  Notez le mot de passe pour le communiquer au nouvel administrateur.
                </p>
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
                + Créer admin
              </button>
            </div>
          </div>
        </div>
      )}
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