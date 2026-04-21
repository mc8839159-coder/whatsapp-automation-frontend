import { useEffect, useState } from 'react';
import { getClients, addClient, deleteClient } from '../services/api';

export default function Clients({ onSelectClient }) {
  const [clients, setClients]   = useState([]);
  const [form, setForm]         = useState({ nom: '', telephone: '', email: '', password: '' });
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  const fetchClients = () => {
    setLoading(true);
    getClients()
      .then(r => setClients(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchClients(); }, []);

  const handleAdd = async () => {
    if (!form.nom || !form.telephone) {
      setError('Nom et téléphone sont obligatoires');
      return;
    }
    try {
      await addClient(form);
      setForm({ nom: '', telephone: '', email: '', password: '' });
      setError('');
      fetchClients();
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de l\'ajout');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce client?')) return;
    await deleteClient(id);
    setClients(c => c.filter(x => x.id !== id));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Clients</h1>
        <p className="text-gray-500 text-sm mt-1">Gérer vos clients WhatsApp</p>
      </div>

      {/* Add Form */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-400 mb-4">Ajouter un client</h2>
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <input
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
            placeholder="Nom complet"
            value={form.nom}
            onChange={e => setForm({ ...form, nom: e.target.value })}
          />
          <input
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
            placeholder="Téléphone (212XXXXXXXXX)"
            value={form.telephone}
            onChange={e => setForm({ ...form, telephone: e.target.value })}
          />
          <input
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
            placeholder="Email (optionnel)"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
            placeholder="Mot de passe (optionnel)"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button
          onClick={handleAdd}
          className="mt-4 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition"
        >
          + Ajouter client
        </button>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500 text-sm">Chargement...</p>
        ) : clients.length === 0 ? (
          <p className="p-6 text-gray-500 text-sm">Aucun client trouvé.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Nom</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Téléphone</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Email</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Messages</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => (
                <tr key={c.id} className={`border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                  <td className="px-5 py-3 font-medium text-white">{c.nom}</td>
                  <td className="px-5 py-3 text-gray-400">{c.telephone}</td>
                  <td className="px-5 py-3 text-gray-400">{c.email || '—'}</td>
                  <td className="px-5 py-3">
                    <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-1 rounded-lg">
                      {c.messages_count ?? 0} msgs
                    </span>
                  </td>
                  <td className="px-5 py-3 flex gap-2 justify-end">
                    <button
                      onClick={() => onSelectClient(c)}
                      className="bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-500/30 transition"
                    >
                      💬 Chat
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="bg-red-500/10 text-red-400 px-3 py-1.5 rounded-lg text-xs hover:bg-red-500/20 transition"
                    >
                      Suppr
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}