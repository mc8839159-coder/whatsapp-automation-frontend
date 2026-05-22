import { useEffect, useState } from 'react';
import { getRules, addRule, updateRule, deleteRule } from '../services/api';

export default function Automation({ dark }) {
  const [rules, setRules]     = useState([]);
  const [form, setForm]       = useState({ keyword: '', reply: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(true);

  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';
  const inp = dark
    ? 'bg-gray-800 border-gray-700 text-white focus:border-emerald-500'
    : 'bg-white border-gray-200 text-gray-800 focus:border-emerald-500';

  const fetchRules = () => {
    setLoading(true);
    getRules().then(r => setRules(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRules(); }, []);

  const handleAdd = async () => {
    if (!form.keyword || !form.reply) { setError('Keyword et réponse obligatoires'); return; }
    try {
      await addRule(form);
      setForm({ keyword: '', reply: '' });
      setError('');
      fetchRules();
    } catch (e) { setError('Erreur'); }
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
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${t}`}>Chatbot Rules</h1>
        <p className={`text-sm mt-1 ${ts}`}>Gérer les réponses automatiques par mots-clés</p>
      </div>

      {/* Add Form */}
      <div className={`${bg} border ${bd} rounded-xl p-5 mb-6`}>
        <h2 className={`text-sm font-semibold ${ts} mb-4`}>➕ Ajouter une règle</h2>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={`text-xs mb-1 block ${ts}`}>Mot-clé</label>
            <input className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition ${inp}`}
              placeholder="ex: prix, bonjour, menu..."
              value={form.keyword} onChange={e => setForm({ ...form, keyword: e.target.value })} />
          </div>
          <div>
            <label className={`text-xs mb-1 block ${ts}`}>Réponse automatique</label>
            <input className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none transition ${inp}`}
              placeholder="ex: Nos prix commencent à 99 DH..."
              value={form.reply} onChange={e => setForm({ ...form, reply: e.target.value })} />
          </div>
        </div>
        <button onClick={handleAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition">
          + Ajouter règle
        </button>
      </div>

      {/* Rules List */}
      <div className={`${bg} border ${bd} rounded-xl overflow-hidden`}>
        <div className={`px-5 py-3 border-b ${bd} flex items-center justify-between`}>
          <h2 className={`text-sm font-semibold ${ts}`}>{rules.length} règle{rules.length !== 1 ? 's' : ''} configurée{rules.length !== 1 ? 's' : ''}</h2>
        </div>
        {loading ? (
          <p className={`p-6 text-sm ${ts}`}>Chargement...</p>
        ) : rules.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-4xl mb-3">🤖</p>
            <p className={`text-sm ${ts}`}>Aucune règle — ajoutez votre première règle!</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className={`border-b ${bd}`}>
              <tr>
                {['Mot-clé', 'Réponse automatique', 'Statut', ''].map(h => (
                  <th key={h} className={`text-left px-5 py-3 font-medium ${ts}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, i) => (
                <tr key={rule.id} className={`border-b ${bd} last:border-0 transition ${dark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'}`}>
                  <td className="px-5 py-4">
                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1 rounded-lg text-xs font-mono">
                      {rule.keyword}
                    </span>
                  </td>
                  <td className={`px-5 py-4 max-w-xs truncate ${ts}`}>{rule.reply}</td>
                  <td className="px-5 py-4">
                    <button onClick={() => handleToggle(rule)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition border ${
                        rule.active
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : dark ? 'bg-gray-800 text-gray-500 border-gray-700' : 'bg-gray-100 text-gray-400 border-gray-200'
                      }`}>
                      {rule.active ? '✅ Actif' : '⏸ Inactif'}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => handleDelete(rule.id)}
                      className="border border-red-200 text-red-500 px-3 py-1.5 rounded-lg text-xs hover:bg-red-50 transition">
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