import { useEffect, useState } from 'react';

export default function WhatsAppProfiles() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const entrepriseId = user.id || null;
  const [status, setStatus]   = useState('loading');
  const [qrCode, setQrCode]   = useState(null);
  const [info, setInfo]       = useState(null);

  const BAILEYS_URL = 'http://127.0.0.1:3002';

  const checkStatus = async () => {
    try {
      const res  = await fetch(`${BAILEYS_URL}/session/qr/${entrepriseId}`);
      const data = await res.json();
      setStatus(data.status || 'not_started');
      if (data.qr) setQrCode(data.qr);
      if (data.info) setInfo(data.info);
    } catch (e) { console.error(e); setStatus('error'); }
  };

  const startSession = async () => {
    setStatus('connecting');
    try {
      await fetch(`${BAILEYS_URL}/session/logout/${entrepriseId}`, { method: 'POST' });
      await new Promise(r => setTimeout(r, 1000));
      await fetch(`${BAILEYS_URL}/session/start/${entrepriseId}`, { method: 'POST' });
      setTimeout(checkStatus, 3000);
    } catch (e) { console.error(e); setStatus('error'); }
  };

  const logout = async () => {
    if (!confirm('Déconnecter WhatsApp?')) return;
    await fetch(`${BAILEYS_URL}/session/logout/${entrepriseId}`, { method: 'POST' });
    setStatus('not_started');
    setInfo(null);
    setQrCode(null);
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-base)', fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="border-b px-8 py-6 flex items-center justify-between"
           style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-elevated)' }}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
            WhatsApp Integration
          </p>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
            Profils WhatsApp
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
            Connectez votre WhatsApp via QR Code pour automatiser vos messages
          </p>
        </div>
        <button
          onClick={checkStatus}
          className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition"
          style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
        >
          🔄 Actualiser
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-3xl mx-auto">

          {/* CONNECTED */}
          {status === 'connected' && info ? (
            <div className="rounded-2xl overflow-hidden border"
                 style={{
                   background: 'var(--bg-card)',
                   borderColor: 'rgba(34,197,94,.35)',
                   boxShadow: '0 0 0 1px rgba(34,197,94,.18), 0 0 32px rgba(34,197,94,.12), var(--shadow-md)',
                 }}>
              <div className="px-6 py-3 flex items-center justify-between"
                   style={{ background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-white text-sm font-bold">WhatsApp Connecté</span>
                </div>
                <span className="text-white/80 text-xs font-medium">✅ Session Active</span>
              </div>

              <div className="p-6 flex items-center gap-5">
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl flex-shrink-0"
                     style={{
                       background: 'rgba(34,197,94,.15)',
                       border: '2px solid rgba(34,197,94,.35)',
                       boxShadow: '0 0 24px rgba(34,197,94,.30)',
                     }}>
                  📱
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--fg-1)' }}>
                    {info.name || 'WhatsApp'}
                  </h2>
                  <p className="text-sm font-mono mb-3" style={{ color: 'var(--gold-300)' }}>
                    +{info.phone}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <Chip color="#22c55e" bg="rgba(34,197,94,.12)">✅ Session active</Chip>
                    <Chip color="var(--gold-300)" bg="rgba(245,180,65,.10)">🤖 AI: Ollama + Groq</Chip>
                    <Chip color="#3b82f6" bg="rgba(59,130,246,.12)">⚡ Baileys</Chip>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition border"
                  style={{
                    background: 'rgba(239,68,68,.10)',
                    color: '#ef4444',
                    borderColor: 'rgba(239,68,68,.30)',
                  }}
                >
                  🔌 Déconnecter
                </button>
              </div>

              <div className="border-t px-6 py-4"
                   style={{ borderColor: 'var(--border-strong)', background: 'rgba(34,197,94,.05)' }}>
                <p className="text-sm" style={{ color: 'var(--fg-2)' }}>
                  ✨ <strong style={{ color: 'var(--fg-1)' }}>Tous les messages</strong> reçus seront traités par l'IA et affichés dans <strong style={{ color: 'var(--gold-300)' }}>WhatsApp Web</strong>.
                </p>
              </div>
            </div>

          /* QR CODE */
          ) : status === 'qr' && qrCode ? (
            <div className="rounded-2xl overflow-hidden border"
                 style={{ background: 'var(--bg-card)', borderColor: 'rgba(245,180,65,.30)', boxShadow: 'var(--glow-gold-soft)' }}>
              <div className="px-6 py-3" style={{ background: 'var(--grad-gold)' }}>
                <span className="font-bold text-sm" style={{ color: '#1a1208' }}>
                  📱 Scanner pour connecter votre WhatsApp
                </span>
              </div>

              <div className="p-8 flex flex-col items-center">
                <div className="p-4 rounded-2xl mb-6 bg-white"
                     style={{
                       border: '2px solid var(--gold-400)',
                       boxShadow: 'var(--glow-gold-soft)',
                     }}>
                  <img src={qrCode} alt="QR Code" className="w-64 h-64" />
                </div>

                <div className="w-full max-w-md space-y-3">
                  <h3 className="font-bold text-center mb-4" style={{ color: 'var(--fg-1)' }}>Étapes:</h3>
                  {[
                    'Ouvrez WhatsApp sur votre téléphone',
                    'Paramètres → Appareils liés',
                    'Lier un appareil',
                    'Scannez ce QR code',
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                           style={{
                             background: 'var(--grad-gold)',
                             color: '#1a1208',
                           }}>
                        {i + 1}
                      </div>
                      <p style={{ color: 'var(--fg-2)' }}>{step}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2 text-sm" style={{ color: 'var(--gold-300)' }}>
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--gold-400)' }}></div>
                  <span className="font-medium">En attente du scan...</span>
                </div>
              </div>
            </div>

          /* CONNECTING */
          ) : status === 'connecting' ? (
            <div className="rounded-2xl p-16 flex flex-col items-center border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 animate-pulse"
                   style={{
                     background: 'var(--grad-gold)',
                     boxShadow: 'var(--glow-gold)',
                   }}>
                <span className="text-4xl">⏳</span>
              </div>
              <p className="text-sm font-medium" style={{ color: 'var(--fg-2)' }}>
                Génération du QR Code...
              </p>
            </div>

          /* DISCONNECTED */
          ) : status === 'disconnected' ? (
            <div className="rounded-2xl overflow-hidden border"
                 style={{ background: 'var(--bg-card)', borderColor: 'rgba(245,158,11,.35)' }}>
              <div className="px-6 py-3"
                   style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                <span className="font-bold text-white text-sm">⚠️ Session déconnectée</span>
              </div>
              <div className="p-12 flex flex-col items-center">
                <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
                     style={{
                       background: 'rgba(245,158,11,.15)',
                       border: '2px solid rgba(245,158,11,.35)',
                     }}>
                  <span className="text-5xl">🔌</span>
                </div>
                <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--fg-1)' }}>
                  WhatsApp déconnecté
                </h2>
                <p className="text-sm mb-8 text-center max-w-md" style={{ color: 'var(--fg-3)' }}>
                  Cliquez sur "Reconnecter" pour générer un nouveau QR Code.
                </p>
                <button
                  onClick={startSession}
                  className="px-8 py-3 rounded-xl font-bold text-sm transition"
                  style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}
                >
                  📱 Reconnecter
                </button>
              </div>
            </div>

          /* NOT STARTED */
          ) : (
            <div className="rounded-2xl overflow-hidden border"
                 style={{
                   background: 'var(--bg-card)',
                   borderColor: 'rgba(245,180,65,.30)',
                   boxShadow: '0 0 0 1px rgba(245,180,65,.18), 0 0 48px rgba(245,180,65,.12), var(--shadow-md)',
                 }}>
              <div className="px-6 py-3" style={{ background: 'var(--grad-gold)' }}>
                <span className="font-bold text-sm" style={{ color: '#1a1208' }}>
                  📱 Connectez votre WhatsApp
                </span>
              </div>

              <div className="p-12 flex flex-col items-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none"
                     style={{ background: 'radial-gradient(400px 200px at 50% 0%, rgba(245,180,65,.12), transparent 70%)' }}></div>

                <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 relative"
                     style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
                  <span className="text-5xl">💬</span>
                </div>
                <h2 className="text-2xl font-bold mb-2 relative" style={{ color: 'var(--fg-1)' }}>
                  Aucun WhatsApp connecté
                </h2>
                <p className="text-sm mb-8 text-center max-w-md relative" style={{ color: 'var(--fg-3)' }}>
                  Connectez votre WhatsApp pour permettre à l'IA de répondre automatiquement à vos clients 24h/24.
                </p>
                <button
                  onClick={startSession}
                  className="px-8 py-3 rounded-xl font-bold text-sm transition relative"
                  style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}
                >
                  📱 Générer QR Code
                </button>
              </div>
            </div>
          )}

          {/* Info card */}
          <div className="mt-6 rounded-xl p-4 flex gap-3 border"
               style={{
                 background: 'rgba(245,180,65,.05)',
                 borderColor: 'rgba(245,180,65,.20)',
               }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                 style={{ background: 'rgba(245,180,65,.15)' }}>
              💡
            </div>
            <div>
              <p className="text-sm font-bold mb-1" style={{ color: 'var(--gold-300)' }}>
                Comment ça marche?
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fg-2)' }}>
                Une fois connecté, tous les messages reçus seront traités automatiquement par l'IA <strong style={{ color: 'var(--fg-1)' }}>(Ollama + Groq)</strong>. L'agent répondra en français, arabe, anglais ou darija selon la langue du client.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function Chip({ children, color, bg }) {
  return (
    <span className="text-xs px-3 py-1 rounded-full font-semibold inline-flex items-center"
          style={{ background: bg, color, border: `1px solid ${color}30` }}>
      {children}
    </span>
  );
}