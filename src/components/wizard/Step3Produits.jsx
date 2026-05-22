import { useState, useEffect } from 'react';
import {
  getProduits,
  addProduit,
  updateProduit,
  deleteProduit,
  toggleProduit,
  importProduits,
} from '../../services/api';

export default function Step3Produits({ dark, formData }) {
  const [produits, setProduits]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [editingProduit, setEditing]  = useState(null);
  const [search, setSearch]           = useState('');
  const [importing, setImporting]     = useState(false);
  const [form, setForm] = useState({
    nom: '',
    description: '',
    prix: '',
    stock: '',
    category: '',
    image: '',
    active: true,
  });

  // Theme classes
  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bg2 = dark ? 'bg-gray-800'     : 'bg-gray-50';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';
  const inp = dark
    ? 'bg-gray-800 border-gray-700 text-white focus:border-emerald-500'
    : 'bg-white border-gray-200 text-gray-800 focus:border-emerald-500';

  // ============================================
  // LOAD PRODUITS
  // ============================================
  useEffect(() => {
    loadProduits();
  }, []);

  const loadProduits = async () => {
    setLoading(true);
    try {
      const res = await getProduits();
      setProduits(res.data.produits || []);
    } catch (e) {
      console.error('Error loading produits:', e);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // OPEN MODAL (Add or Edit)
  // ============================================
  const openAddModal = () => {
    setEditing(null);
    setForm({
      nom: '', description: '', prix: '', stock: '',
      category: '', image: '', active: true,
    });
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setEditing(p);
    setForm({
      nom: p.nom || '',
      description: p.description || '',
      prix: p.prix || '',
      stock: p.stock || '',
      category: p.category || '',
      image: p.image || '',
      active: p.active,
    });
    setShowModal(true);
  };

  // ============================================
  // SAVE (Add or Update)
  // ============================================
  const handleSave = async () => {
    if (!form.nom.trim()) {
      alert('Le nom du produit est requis');
      return;
    }

    try {
      const payload = {
        ...form,
        prix:  form.prix ? parseFloat(form.prix) : 0,
        stock: form.stock ? parseInt(form.stock, 10) : 0,
      };

      if (editingProduit) {
        await updateProduit(editingProduit.id, payload);
      } else {
        await addProduit(payload);
      }

      setShowModal(false);
      await loadProduits();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    }
  };

  // ============================================
  // DELETE
  // ============================================
  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try {
      await deleteProduit(id);
      await loadProduits();
    } catch (e) {
      alert('Erreur: ' + e.message);
    }
  };

  // ============================================
  // TOGGLE ACTIVE
  // ============================================
  const handleToggle = async (id) => {
    try {
      await toggleProduit(id);
      await loadProduits();
    } catch (e) {
      alert('Erreur: ' + e.message);
    }
  };

  // ============================================
  // CSV IMPORT
  // ============================================
  const handleCsvImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length < 2) {
        alert('CSV vide ou invalide');
        setImporting(false);
        return;
      }

      // Parse CSV: header = nom,description,prix,stock,category
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const items = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim());
        const item = {};
        headers.forEach((h, idx) => {
          item[h] = cols[idx] || '';
        });

        if (item.nom) {
          items.push({
            nom: item.nom,
            description: item.description || '',
            prix: parseFloat(item.prix) || 0,
            stock: parseInt(item.stock, 10) || 0,
            category: item.category || '',
          });
        }
      }

      if (items.length === 0) {
        alert('Aucun produit valide trouvé dans le CSV');
        setImporting(false);
        return;
      }

      const res = await importProduits({ produits: items });
      alert(`✅ ${res.data.created_count} produits importés!`);
      await loadProduits();
    } catch (err) {
      alert('Erreur import CSV: ' + err.message);
    } finally {
      setImporting(false);
      e.target.value = ''; // Reset input
    }
  };

  // ============================================
  // FILTERED PRODUITS
  // ============================================
  const filtered = produits.filter(p =>
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(search.toLowerCase())
  );

  // ============================================
  // RENDER
  // ============================================
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h3 className={`text-2xl font-bold ${t}`}>📦 Votre catalogue produits</h3>
        <p className={`text-sm ${ts} mt-1`}>
          Ajoutez vos produits/services. L'agent les utilisera pour répondre aux clients.
        </p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Rechercher un produit..."
          className={`flex-1 border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
        />

        <label className={`cursor-pointer border ${bd} ${t} hover:bg-emerald-50 px-4 py-2.5 rounded-xl text-sm font-medium transition flex items-center gap-2 justify-center`}>
          {importing ? '⏳ Import...' : '📥 Importer CSV'}
          <input
            type="file"
            accept=".csv"
            onChange={handleCsvImport}
            disabled={importing}
            className="hidden"
          />
        </label>

        <button
          onClick={openAddModal}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition shadow-lg shadow-emerald-200"
        >
          + Ajouter un produit
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className={ts}>Chargement...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div className={`${bg2} rounded-2xl p-12 text-center`}>
          <div className="text-6xl mb-3">📦</div>
          <p className={`text-lg font-semibold ${t} mb-2`}>
            {search ? 'Aucun produit trouvé' : 'Aucun produit dans votre catalog'}
          </p>
          <p className={`text-sm ${ts} mb-5`}>
            {search
              ? 'Essayez avec un autre mot-clé'
              : 'Ajoutez vos produits pour que l\'agent puisse les présenter aux clients'}
          </p>
          {!search && (
            <button
              onClick={openAddModal}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition"
            >
              + Ajouter votre premier produit
            </button>
          )}
        </div>
      )}

      {/* Produits Grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(p => (
            <div
              key={p.id}
              className={`${bg} border ${bd} rounded-xl p-4 transition hover:border-emerald-300 ${
                !p.active ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Image / Placeholder */}
                <div className={`w-16 h-16 ${bg2} rounded-lg flex items-center justify-center text-2xl shrink-0 overflow-hidden`}>
                  {p.image ? (
                    <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                  ) : (
                    '📦'
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`font-semibold text-sm ${t} truncate`}>{p.nom}</h4>
                    <span className="text-emerald-500 font-bold text-sm shrink-0">
                      {p.prix} MAD
                    </span>
                  </div>

                  {p.category && (
                    <p className={`text-[10px] ${ts} uppercase tracking-wide mt-0.5`}>
                      {p.category}
                    </p>
                  )}

                  {p.description && (
                    <p className={`text-xs ${ts} mt-1 line-clamp-2`}>{p.description}</p>
                  )}

                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      p.stock > 0
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-red-50 text-red-500'
                    }`}>
                      {p.stock > 0 ? `Stock: ${p.stock}` : 'Rupture'}
                    </span>

                    <button
                      onClick={() => handleToggle(p.id)}
                      className={`text-[10px] px-2 py-0.5 rounded-full transition ${
                        p.active
                          ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {p.active ? '✓ Actif' : '⏸ Inactif'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-3 pt-3 border-t ${bd}">
                <button
                  onClick={() => openEditModal(p)}
                  className={`flex-1 text-xs border ${bd} ${ts} hover:bg-emerald-50 py-2 rounded-lg transition`}
                >
                  ✏️ Modifier
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="text-xs border border-red-200 text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Count footer */}
      {!loading && filtered.length > 0 && (
        <p className={`text-xs ${ts} text-center mt-4`}>
          {filtered.length} produit{filtered.length > 1 ? 's' : ''}
          {search && ` (sur ${produits.length})`}
        </p>
      )}

      {/* CSV Format Hint */}
      <div className={`${bg2} rounded-xl p-4 mt-5`}>
        <div className="flex items-start gap-3">
          <span className="text-xl">💡</span>
          <div className="flex-1">
            <p className={`text-xs font-medium ${t} mb-1`}>Format CSV pour import:</p>
            <code className={`text-[10px] ${ts} block bg-black/5 dark:bg-white/5 rounded p-2 mt-1 font-mono`}>
              nom,description,prix,stock,category<br/>
              Pizza Margherita,Tomate mozzarella,45,100,Pizzas<br/>
              Tacos M,Bœuf frites,35,50,Tacos
            </code>
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* MODAL ADD/EDIT */}
      {/* ============================================ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className={`${bg} rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto`}>
            <div className={`px-6 pt-5 pb-4 border-b ${bd} flex items-center justify-between`}>
              <h3 className={`font-bold text-lg ${t}`}>
                {editingProduit ? '✏️ Modifier produit' : '+ Nouveau produit'}
              </h3>
              <button onClick={() => setShowModal(false)} className={ts}>✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>
                  Nom du produit <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={e => setForm({ ...form, nom: e.target.value })}
                  placeholder="ex: Pizza Margherita"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                />
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="ex: Tomate, mozzarella, basilic frais"
                  rows={2}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none resize-none ${inp}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-xs font-medium mb-1 block ${ts}`}>Prix (MAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.prix}
                    onChange={e => setForm({ ...form, prix: e.target.value })}
                    placeholder="0.00"
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                  />
                </div>
                <div>
                  <label className={`text-xs font-medium mb-1 block ${ts}`}>Stock</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })}
                    placeholder="0"
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                  />
                </div>
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>Catégorie</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  placeholder="ex: Pizzas, Boissons, Desserts..."
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                />
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>URL Image (optionnel)</label>
                <input
                  type="text"
                  value={form.image}
                  onChange={e => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={form.active}
                  onChange={e => setForm({ ...form, active: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500"
                />
                <label htmlFor="active" className={`text-sm ${t} cursor-pointer`}>
                  Produit actif (visible par l'agent)
                </label>
              </div>
            </div>

            <div className={`px-6 py-4 border-t ${bd} flex gap-3`}>
              <button
                onClick={() => setShowModal(false)}
                className={`flex-1 border ${bd} ${ts} py-2.5 rounded-xl text-sm transition hover:bg-gray-50`}
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-medium transition"
              >
                {editingProduit ? 'Mettre à jour' : 'Ajouter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}