import { useState, useEffect } from 'react';
import {
  getProduits, addProduit, updateProduit,
  deleteProduit, uploadProduitImage,
} from '../services/api';

// Presets dyal tailles
const TAILLES_PRESETS = {
  vetement:  ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  chaussure: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'],
};

export default function Produits() {
  const [produits, setProduits]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    nom: '', description: '', prix: '', prix_comparaison: '',
    stock: '', category: '', image: '', poids: '', status: 'actif',
    tailles: [], tailles_type: 'none',
  });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getProduits();
      setProduits(res.data.produits || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ nom: '', description: '', prix: '', prix_comparaison: '',
              stock: '', category: '', image: '', poids: '', status: 'actif',
              tailles: [], tailles_type: 'none' });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      nom: p.nom || '', description: p.description || '',
      prix: p.prix && p.prix > 0 ? p.prix : '', 
      prix_comparaison: p.prix_comparaison && p.prix_comparaison > 0 ? p.prix_comparaison : '',
      stock: p.stock && p.stock > 0 ? p.stock : '', 
      category: p.category || '',
      image: p.image || '', 
      poids: p.poids && p.poids > 0 ? p.poids : '',
      status: p.status || 'actif',
      tailles: Array.isArray(p.tailles) ? p.tailles : [],
      tailles_type: p.tailles_type || 'none',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nom.trim()) { alert('Nom produit requis'); return; }
    try {
      const payload = {
        ...form,
        prix:  form.prix ? parseFloat(form.prix) : 0,
        prix_comparaison: form.prix_comparaison ? parseFloat(form.prix_comparaison) : null,
        stock: form.stock ? parseInt(form.stock, 10) : 0,
        poids: form.poids ? parseFloat(form.poids) : 0,
        active: form.status === 'actif',
        tailles: form.tailles_type === 'none' ? null : form.tailles,
      };
      if (editing) await updateProduit(editing.id, payload);
      else await addProduit(payload);
      setShowModal(false);
      await load();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await uploadProduitImage(formData);
      setForm(prev => ({ ...prev, image: 'http://127.0.0.1:8000' + res.data.url }));
    } catch (err) {
      alert('Erreur upload: ' + (err.response?.data?.message || err.message));
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try { await deleteProduit(id); await load(); }
    catch (e) { alert('Erreur: ' + e.message); }
  };

  // Toggle taille dans le tableau
  const toggleTaille = (taille) => {
    setForm(prev => ({
      ...prev,
      tailles: prev.tailles.includes(taille)
        ? prev.tailles.filter(t => t !== taille)
        : [...prev.tailles, taille].sort(),
    }));
  };

  // Switch tailles_type → reset tailles
  const setTaillesType = (type) => {
    setForm(prev => ({
      ...prev,
      tailles_type: type,
      tailles: type === 'none' ? [] : prev.tailles,
    }));
  };

  // Add custom taille (libre mode)
  const [customTaille, setCustomTaille] = useState('');
  const addCustomTaille = () => {
    const t = customTaille.trim();
    if (t && !form.tailles.includes(t)) {
      setForm(prev => ({ ...prev, tailles: [...prev.tailles, t].sort() }));
      setCustomTaille('');
    }
  };

  const filtered = produits.filter(p =>
    p.nom.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total:     produits.length,
    actif:     produits.filter(p => p.status === 'actif' && p.stock > 0).length,
    rupture:   produits.filter(p => p.stock <= 0).length,
    brouillon: produits.filter(p => p.status === 'brouillon').length,
  };

  return (
    <div className="p-8 max-w-7xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            Catalogue
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Gestion des produits
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Gérer votre catalogue et inventaire
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
            style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Ajouter un produit
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon="📦" label="Total des produits" value={stats.total} highlight />
        <StatCard icon="✅" label="Actif" value={stats.actif} />
        <StatCard icon="⚠️" label="Rupture de stock" value={stats.rupture} />
        <StatCard icon="📝" label="Brouillons" value={stats.brouillon} />
      </div>

      {/* Search */}
      <div className="rounded-2xl p-4 mb-6 flex gap-3 border"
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
            placeholder="Rechercher des produits..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--fg-1)' }}
          />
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
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--fg-1)' }}>
            {search ? 'Aucun produit trouvé' : 'Aucun produit pour le moment'}
          </h3>
          <p className="text-sm mb-6" style={{ color: 'var(--fg-3)' }}>
            {search ? 'Essayez un autre mot-clé' : 'Ajoutez votre premier produit pour commencer'}
          </p>
          {!search && (
            <button
              onClick={openAdd}
              className="px-6 h-10 rounded-xl text-sm font-semibold transition inline-flex items-center gap-2"
              style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
            >
              + Ajouter votre premier produit
            </button>
          )}
        </div>
      )}

      {/* Products Grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(p => (
            <div key={p.id}
                 className="rounded-2xl overflow-hidden transition group border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}
                 onMouseEnter={(e) => {
                   e.currentTarget.style.borderColor = 'rgba(245,180,65,.30)';
                   e.currentTarget.style.boxShadow = 'var(--glow-gold-soft)';
                 }}
                 onMouseLeave={(e) => {
                   e.currentTarget.style.borderColor = 'var(--border-strong)';
                   e.currentTarget.style.boxShadow = 'none';
                 }}>
              {/* Image */}
              <div className="aspect-square flex items-center justify-center relative overflow-hidden"
                   style={{ background: 'var(--bg-input)' }}>
                {p.image ? (
                  <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-6xl opacity-30">📦</span>
                )}
                {p.status === 'brouillon' && (
                  <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-1 rounded-md"
                        style={{ background: 'rgba(245,158,11,.18)', color: '#f59e0b', border: '1px solid rgba(245,158,11,.30)' }}>
                    BROUILLON
                  </span>
                )}
                {p.stock <= 0 && (
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-1 rounded-md"
                        style={{ background: 'rgba(239,68,68,.18)', color: '#ef4444', border: '1px solid rgba(239,68,68,.30)' }}>
                    RUPTURE
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-4">
                {p.category && (
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1"
                     style={{ color: 'var(--gold-400)' }}>
                    {p.category}
                  </p>
                )}
                <h4 className="font-bold mb-1.5 truncate" style={{ color: 'var(--fg-1)' }}>
                  {p.nom}
                </h4>
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="font-extrabold text-lg gold-text">
                    {p.prix} MAD
                  </span>
                  {p.prix_comparaison && p.prix_comparaison > p.prix && (
                    <span className="text-xs line-through" style={{ color: 'var(--fg-4)' }}>
                      {p.prix_comparaison} MAD
                    </span>
                  )}
                </div>

                {/* Tailles preview */}
                {p.tailles && Array.isArray(p.tailles) && p.tailles.length > 0 && (
                  <div className="mb-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--fg-4)' }}>
                      📏 Tailles
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {p.tailles.map(t => (
                        <span key={t} 
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                              style={{ 
                                background: 'rgba(245,180,65,.10)', 
                                color: 'var(--gold-300)',
                                border: '1px solid rgba(245,180,65,.25)',
                              }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(p)}
                    className="flex-1 py-2 rounded-lg text-xs font-medium transition"
                    style={{ background: 'rgba(245,180,65,.10)', color: 'var(--gold-300)' }}
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="px-3 py-2 rounded-lg text-xs transition"
                    style={{ background: 'rgba(239,68,68,.10)', color: '#ef4444' }}
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
             style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border"
               style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}>
            <div className="px-6 pt-5 pb-4 border-b flex items-center justify-between sticky top-0 z-10"
                 style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
              <div>
                <h3 className="font-bold text-lg" style={{ color: 'var(--fg-1)' }}>
                  {editing ? '✏️ Modifier le produit' : '✨ Nouveau produit'}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>Remplir les détails du produit</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-2xl" style={{ color: 'var(--fg-3)' }}>✕</button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Left col */}
              <div className="md:col-span-2 space-y-4">
                {/* Image upload */}
                <div>
                  <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--fg-3)' }}>
                    Image du produit
                  </label>

                  <label className="rounded-xl aspect-video flex items-center justify-center overflow-hidden cursor-pointer transition relative border-2 border-dashed"
                         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
                         onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--gold-400)'}
                         onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-strong)'}>
                    {form.image ? (
                      <>
                        <img src={form.image} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition"
                             style={{ background: 'rgba(0,0,0,0.6)' }}>
                          <span className="text-white font-medium text-sm">📷 Changer l'image</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center">
                        {uploading ? (
                          <>
                            <div className="inline-block w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
                                 style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
                            <p className="text-xs mt-2" style={{ color: 'var(--fg-3)' }}>Upload en cours...</p>
                          </>
                        ) : (
                          <>
                            <p className="text-4xl mb-2 opacity-50">📷</p>
                            <p className="text-sm font-medium" style={{ color: 'var(--fg-1)' }}>Cliquez pour uploader</p>
                            <p className="text-xs mt-1" style={{ color: 'var(--fg-4)' }}>PNG, JPG, WEBP (max 5MB)</p>
                          </>
                        )}
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>

                  {form.image && (
                    <button
                      onClick={() => setForm({ ...form, image: '' })}
                      className="text-xs mt-2 transition"
                      style={{ color: '#ef4444' }}
                    >
                      🗑 Supprimer l'image
                    </button>
                  )}
                </div>

                <FormField
                  label="Titre du produit *"
                  value={form.nom}
                  onChange={v => setForm({ ...form, nom: v })}
                  placeholder="ex: Sneaker ZARA"
                />

                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Décrivez votre produit..."
                    rows={3}
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none border"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
                  />
                </div>

                {/* ============ TAILLES SECTION ============ */}
                <div className="rounded-xl p-4 border space-y-3"
                     style={{ background: 'var(--bg-input)', borderColor: 'rgba(245,180,65,.20)' }}>
                  <p className="text-xs font-semibold" style={{ color: 'var(--gold-300)' }}>
                    📏 Tailles disponibles
                  </p>

                  {/* Type selector */}
                  <div>
                    <label className="text-[10px] mb-1.5 block uppercase tracking-wider font-bold" style={{ color: 'var(--fg-4)' }}>
                      Type de tailles
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: 'none', icon: '🚫', label: 'Aucune' },
                        { id: 'vetement', icon: '👕', label: 'Vêtement' },
                        { id: 'chaussure', icon: '👟', label: 'Chaussure' },
                        { id: 'libre', icon: '✏️', label: 'Libre' },
                      ].map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTaillesType(t.id)}
                          className="px-2 py-2 rounded-lg text-xs font-bold transition border"
                          style={
                            form.tailles_type === t.id
                              ? { background: 'var(--grad-gold)', color: '#1a1208', borderColor: 'transparent' }
                              : { background: 'var(--bg-card)', color: 'var(--fg-3)', borderColor: 'var(--border-strong)' }
                          }
                        >
                          <div className="text-lg mb-0.5">{t.icon}</div>
                          <div>{t.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tailles preset (vetement / chaussure) */}
                  {(form.tailles_type === 'vetement' || form.tailles_type === 'chaussure') && (
                    <div>
                      <label className="text-[10px] mb-1.5 block uppercase tracking-wider font-bold" style={{ color: 'var(--fg-4)' }}>
                        Sélectionnez les tailles disponibles
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {TAILLES_PRESETS[form.tailles_type].map(t => {
                          const selected = form.tailles.includes(t);
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => toggleTaille(t)}
                              className="min-w-[42px] h-10 px-3 rounded-lg text-sm font-bold transition border"
                              style={
                                selected
                                  ? { background: 'var(--grad-gold)', color: '#1a1208', borderColor: 'transparent', boxShadow: 'var(--glow-gold-soft)' }
                                  : { background: 'var(--bg-card)', color: 'var(--fg-3)', borderColor: 'var(--border-strong)' }
                              }
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                      {form.tailles.length > 0 && (
                        <p className="text-[10px] mt-2" style={{ color: 'var(--gold-300)' }}>
                          ✅ {form.tailles.length} taille{form.tailles.length > 1 ? 's' : ''} sélectionnée{form.tailles.length > 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Tailles libre (custom) */}
                  {form.tailles_type === 'libre' && (
                    <div>
                      <label className="text-[10px] mb-1.5 block uppercase tracking-wider font-bold" style={{ color: 'var(--fg-4)' }}>
                        Tailles personnalisées
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={customTaille}
                          onChange={e => setCustomTaille(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomTaille())}
                          placeholder="Ex: Petit, Moyen, 500g, etc."
                          className="flex-1 rounded-lg px-3 py-2 text-sm outline-none border"
                          style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
                        />
                        <button
                          type="button"
                          onClick={addCustomTaille}
                          className="px-4 rounded-lg text-sm font-bold"
                          style={{ background: 'var(--grad-gold)', color: '#1a1208' }}
                        >
                          + Ajouter
                        </button>
                      </div>
                      {form.tailles.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {form.tailles.map(t => (
                            <span key={t}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border"
                                  style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                              {t}
                              <button
                                type="button"
                                onClick={() => toggleTaille(t)}
                                className="hover:scale-110 transition"
                              >
                                ✕
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {form.tailles_type === 'none' && (
                    <p className="text-xs" style={{ color: 'var(--fg-4)' }}>
                      💡 Ce produit n'a pas de tailles (ex: produit unique, alimentaire, service).
                    </p>
                  )}
                </div>
              </div>

              {/* Right col */}
              <div className="space-y-4">
                <Section title="💰 Tarification">
                  <FormField label="Prix (MAD)" type="number" value={form.prix} onChange={v => setForm({ ...form, prix: v })} placeholder="0.00" small />
                  <FormField label="Prix de comparaison" type="number" value={form.prix_comparaison} onChange={v => setForm({ ...form, prix_comparaison: v })} placeholder="0.00" small />
                </Section>

                <Section title="📦 Inventaire">
                  <FormField label="Stock" type="number" value={form.stock} onChange={v => setForm({ ...form, stock: v })} placeholder="0" small />
                  <FormField label="Poids (kg)" type="number" value={form.poids} onChange={v => setForm({ ...form, poids: v })} placeholder="0" small />
                </Section>

                <Section title="🏢 Organisation">
                  <FormField label="Catégorie" value={form.category} onChange={v => setForm({ ...form, category: v })} placeholder="ex: Chaussures" small />
                  <div>
                    <label className="text-xs mb-1 block" style={{ color: 'var(--fg-3)' }}>Statut</label>
                    <select
                      value={form.status}
                      onChange={e => setForm({ ...form, status: e.target.value })}
                      className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
                      style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
                    >
                      <option value="actif">✅ Actif</option>
                      <option value="brouillon">📝 Brouillon</option>
                      <option value="inactif">⏸ Inactif</option>
                    </select>
                  </div>
                </Section>
              </div>
            </div>

            <div className="px-6 py-4 border-t flex gap-3 sticky bottom-0"
                 style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition border"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--fg-2)' }}
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition"
                style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
              >
                {editing ? 'Enregistrer' : 'Créer le produit'}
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

function Section({ title, children }) {
  return (
    <div className="rounded-xl p-4 space-y-3 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <p className="text-xs font-semibold" style={{ color: 'var(--gold-300)' }}>{title}</p>
      {children}
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, type = 'text', small }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--fg-3)' }}>{label}</label>
      <input
        type={type}
        step={type === 'number' ? '0.01' : undefined}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg outline-none border transition text-sm ${small ? 'px-3 py-2' : 'px-4 py-2.5 rounded-xl'}`}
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