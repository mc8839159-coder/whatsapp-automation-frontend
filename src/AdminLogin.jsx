import { useState } from 'react';
import axios from 'axios';

export default function AdminLogin({ onLogin }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) { setError('Remplir tous les champs'); return; }
    setLoading(true); setError('');
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/admin/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onLogin(res.data.role, res.data.user);
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
         style={{ background: 'var(--grad-canvas)', fontFamily: 'var(--font-sans)' }}>

      {/* Decorative red/gold glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
           style={{
             background: 'radial-gradient(circle, rgba(245,180,65,0.12) 0%, transparent 70%)',
             filter: 'blur(80px)',
           }}></div>

      <div className="w-full max-w-md relative z-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4"
               style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#1a1208" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2l3 7h7l-5.5 4 2 7-6.5-4.5L5.5 20l2-7L2 9h7z"/>
            </svg>
          </div>
          <div className="text-4xl font-extrabold tracking-tight mb-2">
            <span className="text-white">Admin</span>
            <span className="gold-text"> Panel</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--fg-3)' }}>
            ChatFlow AI · Gestion des entreprises
          </p>
        </div>

        {/* Admin Badge */}
        <div className="text-center mb-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full inline-flex items-center gap-2"
                style={{
                  background: 'rgba(239,68,68,.12)',
                  color: '#ef4444',
                  border: '1px solid rgba(239,68,68,.30)',
                }}>
            🛡 Accès Restreint
          </span>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 border"
             style={{
               background: 'var(--bg-card)',
               borderColor: 'var(--border-strong)',
               boxShadow: 'var(--shadow-lg)',
             }}>

          {error && (
            <div className="text-sm rounded-xl px-4 py-3 mb-4 border"
                 style={{
                   background: 'rgba(239, 68, 68, 0.1)',
                   borderColor: 'rgba(239, 68, 68, 0.3)',
                   color: '#ef4444',
                 }}>
              ⚠️ {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>
                Email administrateur
              </label>
              <div className="flex items-center gap-3 rounded-xl px-4 py-3 border"
                   style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ color: 'var(--gold-300)' }}>
                  <rect x="3" y="5" width="18" height="14" rx="2"/>
                  <path d="m3 7 9 6 9-6"/>
                </svg>
                <input
                  type="email"
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: 'var(--fg-1)' }}
                  placeholder="admin@chatflow.ai"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>
                Mot de passe
              </label>
              <div className="flex items-center gap-3 rounded-xl px-4 py-3 border"
                   style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ color: 'var(--gold-300)' }}>
                  <rect x="4" y="11" width="16" height="10" rx="2"/>
                  <path d="M8 11V8a4 4 0 0 1 8 0v3"/>
                </svg>
                <input
                  type="password"
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: 'var(--fg-1)' }}
                  placeholder="••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-6 py-3.5 rounded-xl font-semibold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
            style={{
              background: 'var(--grad-gold)',
              color: '#1a1208',
              boxShadow: 'var(--glow-gold)',
            }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                Vérification...
              </>
            ) : (
              <>
                🔐 Connexion Admin
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6"/>
                </svg>
              </>
            )}
          </button>

          {/* Back to entreprise login */}
          <div className="mt-4 text-center">
            <a href="/" className="text-xs transition hover:underline" style={{ color: 'var(--fg-4)' }}>
              ← Retour au login entreprise
            </a>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center mt-6 text-xs" style={{ color: 'var(--fg-4)' }}>
          🛡 Accès sécurisé · Réservé aux administrateurs
        </p>
      </div>
    </div>
  );
}