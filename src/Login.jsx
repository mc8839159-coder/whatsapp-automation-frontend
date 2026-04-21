import { useState } from 'react';
import axios from 'axios';

export default function Login({ onLogin }) {
  const [mode, setMode]         = useState('login'); // login | register
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]         = useState('');
  const [sector, setSector]     = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) { setError('Remplir tous les champs'); return; }
    setLoading(true); setError('');
    try {
      let url, data;
      if (mode === 'register') {
        url  = 'http://127.0.0.1:8000/api/entreprise/register';
        data = { name, email, password, sector };
      } else {
        url  = 'http://127.0.0.1:8000/api/entreprise/login';
        data = { email, password };
      }
      const res = await axios.post(url, data);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onLogin(res.data.role, res.data.user);
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4">
            <span className="text-3xl">📱</span>
          </div>
          <h1 className="text-3xl font-bold text-white">WA Automation</h1>
          <p className="text-gray-400 mt-1">Platform WhatsApp Business</p>
        </div>

        {/* Card */}
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">

          {/* Mode selector */}
          <div className="flex bg-gray-800 rounded-xl p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === 'login' ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              🔐 Connexion
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === 'register' ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              ✨ Inscription
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Nom de l'entreprise</label>
                  <input
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="ex: Snack Hassan, Boutique Sara..."
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Secteur</label>
                  <select
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    value={sector}
                    onChange={e => setSector(e.target.value)}
                  >
                    <option value="">Choisir secteur...</option>
                    <option value="restaurant">🍕 Restaurant / Snack</option>
                    <option value="boutique">👗 Boutique / Mode</option>
                    <option value="immobilier">🏠 Immobilier</option>
                    <option value="sante">🏥 Santé</option>
                    <option value="service">⚙️ Service</option>
                    <option value="autre">📦 Autre</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Email</label>
              <input
                type="email"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                placeholder="snack@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Mot de passe</label>
              <input
                type="password"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-6 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition"
          >
            {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </div>
      </div>
    </div>
  );
}