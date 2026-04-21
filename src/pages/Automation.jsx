import { useEffect, useState } from 'react';
import { getRules, addRule, updateRule, deleteRule } from '../services/api';

export default function Automation() {
  const [rules, setRules]   = useState([]);
  const [form, setForm]     = useState({ keyword: '', reply: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRules = () => {
    setLoading(true);
    getRules()
      .then(r => setRules(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRules(); }, []);

  const handleAdd = async () => {
    if (!form.keyword || !form.reply) {
      setError('Keyword et réponse obligatoires');
      return;
    }
    try {
      await addRule(form);
      setForm({ keyword: '', reply: '' });
      setError('');
      fetchRules();
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur');
    }
  };

  const handleToggle = async (rule) => {
    await updateRule(rule.id, { active: !rule.active });
    fetchRules();
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette règle?')) return;
    await deleteRule(id);
    setRules(r => r.filter(x => x.id !== id));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Automation</h1>
        <p className="text-gray-500 text-sm mt-1">Gérer les réponses automatiques par mots-clés</p>
      </div>

      {/* Add Form */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-400 mb-4">➕ Ajouter une règle</h2>
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-gray-500 text-xs mb-1 block">Mot-clé</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
              placeholder="ex: prix, bonjour, info..."
              value={form.keyword}
              onChange={e => setForm({ ...form, keyword: e.target.value })}
            />
          </div>
          <div>
            <label className="text-gray-500 text-xs mb-1 block">Réponse automatique</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
              placeholder="ex: Nos prix commencent à 99 DH..."
              value={form.reply}
              onChange={e => setForm({ ...form, reply: e.target.value })}
            />
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition"
        >
          + Ajouter règle
        </button>
      </div>

      {/* Rules List */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400">
            {rules.length} règle{rules.length !== 1 ? 's' : ''} configurée{rules.length !== 1 ? 's' : ''}
          </h2>
        </div>
        {loading ? (
          <p className="p-6 text-gray-500 text-sm">Chargement...</p>
        ) : rules.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-4xl mb-3">🤖</p>
            <p className="text-gray-500 text-sm">Aucune règle — ajoutez votre première règle!</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Mot-clé</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Réponse automatique</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Statut</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, i) => (
                <tr key={rule.id} className={`border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                  <td className="px-5 py-4">
                    <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg text-xs font-mono">
                      {rule.keyword}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-300 max-w-xs truncate">{rule.reply}</td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => handleToggle(rule)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                        rule.active
                          ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                          : 'bg-gray-700 text-gray-500 hover:bg-gray-600'
                      }`}
                    >
                      {rule.active ? '✅ Actif' : '⏸ Inactif'}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => handleDelete(rule.id)}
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