import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function Login({ onLogin }) {
  const [mode, setMode]         = useState('login');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [sector, setSector]     = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const containerRef = useRef(null);

  // Mouse tracking for parallax/glow effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async () => {
    if (!email || !password || (mode === 'register' && !name)) {
      setError('Remplir tous les champs');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? 'entreprise/login' : 'entreprise/register';
      const payload = mode === 'login'
        ? { email, password }
        : { name, email, password, sector };

      const res = await axios.post(`http://127.0.0.1:8000/api/${endpoint}`, payload);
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
    <div
      ref={containerRef}
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: '#06080f',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* ============ ANIMATED BACKGROUND LAYERS ============ */}

      {/* Layer 1: Grid texture */}
      <div className="absolute inset-0 pointer-events-none"
           style={{
             backgroundImage: `
               linear-gradient(rgba(245,180,65,0.04) 1px, transparent 1px),
               linear-gradient(90deg, rgba(245,180,65,0.04) 1px, transparent 1px)
             `,
             backgroundSize: '40px 40px',
             maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
           }}></div>

      {/* Layer 2: Mouse-tracked spotlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
        style={{
          background: `radial-gradient(800px circle at ${mousePos.x}% ${mousePos.y}%, rgba(245,180,65,0.10), transparent 50%)`,
        }}
      ></div>

      {/* Layer 3: Floating animated orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Orb size={500} x="10%" y="20%" duration="20s" delay="0s" />
        <Orb size={400} x="80%" y="70%" duration="25s" delay="5s" color="rgba(59,130,246,.06)" />
        <Orb size={300} x="60%" y="15%" duration="18s" delay="2s" />
      </div>

      {/* Layer 4: Noise texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
             mixBlendMode: 'overlay',
           }}></div>

      {/* ============ MAIN CONTENT ============ */}
      <div className="w-full max-w-md relative z-10"
           style={{
             transform: `translate(${(mousePos.x - 50) * 0.02}px, ${(mousePos.y - 50) * 0.02}px)`,
             transition: 'transform 0.3s ease-out',
           }}>
      {/* Logo */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="overflow-hidden" style={{ width: '280px', height: '85px' }}>
            <img
              src="/logo.png"
              alt="ChatFlow AI"
              style={{
                width: '120%',
                height: 'auto',
                marginLeft: '-10%',
                marginTop: '-20px',
                mixBlendMode: 'screen',
                filter: 'contrast(1.15) brightness(1.1) drop-shadow(0 0 30px rgba(245,180,65,0.4))',
              }}
            />
          </div>
          <p className="text-sm mt-2" style={{ color: 'var(--fg-3)' }}>
            Smart WhatsApp Automation Platform
          </p>
        </div>
        {/* ============ GLASSMORPHISM CARD ============ */}
        <div className="relative">
          {/* Glow ring behind card */}
          <div className="absolute -inset-1 rounded-3xl opacity-50 blur-2xl"
               style={{
                 background: 'linear-gradient(135deg, rgba(245,180,65,.30), rgba(59,130,246,.15), rgba(245,180,65,.30))',
                 backgroundSize: '200% 200%',
                 animation: 'gradientShift 8s ease infinite',
               }}></div>

          {/* The card itself */}
          <div className="relative rounded-3xl p-8 backdrop-blur-2xl border overflow-hidden"
               style={{
                 background: 'linear-gradient(135deg, rgba(15,23,42,0.65), rgba(13,20,36,0.55))',
                 borderColor: 'rgba(245,180,65,0.18)',
                 boxShadow: `
                   0 8px 32px 0 rgba(0,0,0,0.45),
                   inset 0 1px 0 0 rgba(255,255,255,0.06),
                   inset 0 -1px 0 0 rgba(0,0,0,0.30)
                 `,
               }}>

            {/* Card inner glow that follows mouse */}
            <div className="absolute inset-0 pointer-events-none rounded-3xl opacity-50"
                 style={{
                   background: `radial-gradient(300px circle at ${mousePos.x}% ${mousePos.y}%, rgba(245,180,65,0.08), transparent 70%)`,
                 }}></div>

            {/* Top reflective highlight */}
            <div className="absolute top-0 left-1/4 right-1/4 h-px"
                 style={{ background: 'linear-gradient(90deg, transparent, rgba(245,180,65,.6), transparent)' }}></div>

            {/* Mode toggle */}
            <div className="relative flex gap-2 mb-6 p-1 rounded-2xl backdrop-blur-md"
                 style={{
                   background: 'rgba(7,9,26,0.6)',
                   border: '1px solid rgba(245,180,65,0.10)',
                 }}>
              <button
                onClick={() => setMode('login')}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all relative"
                style={
                  mode === 'login'
                    ? {
                        background: 'var(--grad-gold)',
                        color: '#1a1208',
                        boxShadow: '0 4px 14px rgba(245,180,65,.40), inset 0 1px 0 rgba(255,255,255,.3)',
                      }
                    : { color: 'var(--fg-3)' }
                }
              >
                🔓 Connexion
              </button>
              <button
                onClick={() => setMode('register')}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all relative"
                style={
                  mode === 'register'
                    ? {
                        background: 'var(--grad-gold)',
                        color: '#1a1208',
                        boxShadow: '0 4px 14px rgba(245,180,65,.40), inset 0 1px 0 rgba(255,255,255,.3)',
                      }
                    : { color: 'var(--fg-3)' }
                }
              >
                ✨ Inscription
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="text-sm rounded-xl px-4 py-3 mb-4 border backdrop-blur-md relative"
                   style={{
                     background: 'rgba(239, 68, 68, 0.10)',
                     borderColor: 'rgba(239, 68, 68, 0.30)',
                     color: '#ef4444',
                   }}>
                ⚠️ {error}
              </div>
            )}

            {/* Form */}
            <div className="space-y-4 relative">
              {mode === 'register' && (
                <GlassInput
                  label="Nom de l'entreprise"
                  icon="🏢"
                  value={name}
                  onChange={setName}
                  placeholder="Ex: Snack Hassan"
                />
              )}

              <GlassInput
                label="Adresse e-mail"
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <rect x="3" y="5" width="18" height="14" rx="2"/>
                    <path d="m3 7 9 6 9-6"/>
                  </svg>
                }
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="contact@example.com"
                onEnter={handleSubmit}
              />

              <GlassInput
                label="Mot de passe"
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <rect x="4" y="11" width="16" height="10" rx="2"/>
                    <path d="M8 11V8a4 4 0 0 1 8 0v3"/>
                  </svg>
                }
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
                onEnter={handleSubmit}
              />

              {mode === 'register' && (
                <div>
                  <label className="text-xs font-bold mb-2 block uppercase tracking-wider"
                         style={{ color: 'var(--fg-3)', letterSpacing: '0.08em' }}>
                    Secteur d'activité
                  </label>
                  <select
                    value={sector}
                    onChange={e => setSector(e.target.value)}
                    className="w-full rounded-xl px-4 py-3 text-sm outline-none border backdrop-blur-md transition-all"
                    style={{
                      background: 'rgba(11,19,34,0.6)',
                      borderColor: 'rgba(245,180,65,0.15)',
                      color: 'var(--fg-1)',
                    }}
                  >
                    <option value="">Choisir un secteur...</option>
                    <option value="restaurant">🍕 Restaurant</option>
                    <option value="boutique">👗 Boutique</option>
                    <option value="immobilier">🏠 Immobilier</option>
                    <option value="sante">⚕️ Santé</option>
                    <option value="service">🔧 Service</option>
                    <option value="autre">📦 Autre</option>
                  </select>
                </div>
              )}
            </div>

            {/* Submit button — premium with shine */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full mt-6 py-3.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 relative overflow-hidden group"
              style={{
                background: 'var(--grad-gold)',
                color: '#1a1208',
                boxShadow: `
                  0 10px 30px rgba(245,180,65,0.40),
                  inset 0 1px 0 rgba(255,255,255,.35),
                  inset 0 -1px 0 rgba(0,0,0,.15)
                `,
              }}
            >
              {/* Shine effect on hover */}
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.4), transparent)' }}></span>

              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    Chargement...
                  </>
                ) : (
                  <>
                    {mode === 'login' ? '🔓 Se connecter' : '✨ Créer mon compte'}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6"/>
                    </svg>
                  </>
                )}
              </span>
            </button>

            {/* Bottom corner highlight */}
            <div className="absolute bottom-0 right-1/4 left-1/4 h-px opacity-50"
                 style={{ background: 'linear-gradient(90deg, transparent, rgba(245,180,65,.4), transparent)' }}></div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center mt-6 text-xs" style={{ color: 'var(--fg-4)' }}>
          © 2026 ChatFlow AI · Smart Automation Platform
        </p>

        {/* Admin link */}
        <p className="text-center mt-2 text-xs">
          <a href="/admin"
             className="transition-colors hover:underline"
             style={{ color: 'var(--fg-4)' }}
             onMouseEnter={(e) => e.target.style.color = 'var(--gold-300)'}
             onMouseLeave={(e) => e.target.style.color = 'var(--fg-4)'}>
            Accès administrateur →
          </a>
        </p>
      </div>

      {/* CSS animations */}
      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50%      { background-position: 100% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%      { transform: translate(30px, -20px) scale(1.05); }
          66%      { transform: translate(-20px, 20px) scale(0.95); }
        }
      `}</style>
    </div>
  );
}

// ===== Floating Orb component =====
function Orb({ size, x, y, duration, delay, color = 'rgba(245,180,65,.10)' }) {
  return (
    <div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background: `radial-gradient(circle, ${color}, transparent 70%)`,
        filter: 'blur(40px)',
        animation: `float ${duration} ease-in-out infinite`,
        animationDelay: delay,
      }}
    ></div>
  );
}

// ===== Glassmorphism Input =====
function GlassInput({ label, icon, type = 'text', value, onChange, placeholder, onEnter }) {
  const [focused, setFocused] = useState(false);

  return (
    <div>
      <label className="text-xs font-bold mb-2 block uppercase tracking-wider"
             style={{ color: 'var(--fg-3)', letterSpacing: '0.08em' }}>
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-xl px-4 py-3 border backdrop-blur-md transition-all"
           style={{
             background: 'rgba(11,19,34,0.6)',
             borderColor: focused ? 'var(--gold-400)' : 'rgba(245,180,65,0.15)',
             boxShadow: focused
               ? '0 0 0 3px rgba(245,180,65,.15), 0 4px 12px rgba(245,180,65,.10)'
               : 'inset 0 1px 0 rgba(255,255,255,0.04)',
           }}>
        <span style={{ color: focused ? 'var(--gold-400)' : 'var(--gold-300)' }}>
          {typeof icon === 'string' ? <span>{icon}</span> : icon}
        </span>
        <input
          type={type}
          className="flex-1 bg-transparent outline-none text-sm"
          style={{ color: 'var(--fg-1)' }}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => e.key === 'Enter' && onEnter && onEnter()}
        />
      </div>
    </div>
  );
}