import { useState, useEffect } from 'react';
import WizardAgent from '../components/wizard/WizardAgent';
import { getAgentConfig, activateAgent, deactivateAgent, getProduits, getFaqs } from '../services/api';

export default function AgentsIA() {
  const [loading, setLoading]       = useState(true);
  const [config, setConfig]         = useState(null);
  const [produitsCount, setProduitsCount] = useState(0);
  const [faqsCount, setFaqsCount]   = useState(0);
  const [showWizard, setShowWizard] = useState(false);
  const [showTest, setShowTest]     = useState(false);
  const [toggling, setToggling]     = useState(false);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [configRes, produitsRes, faqsRes] = await Promise.all([
        getAgentConfig(), getProduits(), getFaqs(),
      ]);
      setConfig(configRes.data.config);
      setProduitsCount(produitsRes.data.count || 0);
      setFaqsCount(faqsRes.data.count || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleToggle = async () => {
    if (toggling) return;
    setToggling(true);
    try {
      if (config.agent_active) await deactivateAgent();
      else await activateAgent();
      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || 'Erreur. Vérifiez votre configuration.');
    } finally { setToggling(false); }
  };

  const isConfigured = config && config.mode && config.business_type;

  const modeLabels = {
    ecommerce:  { emoji: '🛒', label: 'E-commerce' },
    chat:       { emoji: '💬', label: 'Chat support' },
    rendezvous: { emoji: '📅', label: 'Rendez-vous' },
  };
  const businessLabels = {
    ecommerce: '🛍️ E-commerce', restaurant: '🍕 Restaurant',
    beaute: '💄 Beauté', immobilier: '🏠 Immobilier',
    sante: '⚕️ Santé', education: '📚 Éducation',
    services: '🔧 Services', autre: '📦 Autre',
  };
  const tonLabels = {
    professionnel: '👔 Professionnel', amical: '😊 Amical', persuasif: '💼 Persuasif',
  };
  const langueLabels = {
    auto: '🌍 Auto-détection', fr: '🇫🇷 Français',
    ar: '🇲🇦 Darija', en: '🇬🇧 English', ar_std: '🇸🇦 Arabe standard',
  };

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>
        <div className="rounded-2xl p-16 flex flex-col items-center border"
             style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
          <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--fg-3)' }}>Chargement de votre agent IA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
          Intelligence Artificielle
        </p>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
          Agent IA
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
          Configurez votre assistant intelligent pour WhatsApp
        </p>
      </div>

      {/* CASE 1: Pas configuré */}
      {!isConfigured && (
        <div className="rounded-2xl p-12 flex flex-col items-center text-center border relative overflow-hidden"
             style={{
               background: 'var(--bg-card)',
               borderColor: 'rgba(245,180,65,.30)',
               boxShadow: '0 0 0 1px rgba(245,180,65,.18), 0 0 48px rgba(245,180,65,.12), var(--shadow-md)',
             }}>
          <div className="absolute inset-0 pointer-events-none"
               style={{ background: 'radial-gradient(400px 200px at 50% 0%, rgba(245,180,65,.10), transparent 70%)' }}></div>

          <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6 relative"
               style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
            <span className="text-5xl">🤖</span>
          </div>

          <h2 className="text-2xl font-bold mb-3 relative" style={{ color: 'var(--fg-1)' }}>
            Créez votre assistant IA
          </h2>
          <p className="mb-2 max-w-md relative" style={{ color: 'var(--fg-2)' }}>
            Configurez un agent intelligent en 5 étapes simples
          </p>
          <p className="text-xs mb-8 max-w-md relative" style={{ color: 'var(--fg-4)' }}>
            Il répondra automatiquement à vos clients sur WhatsApp,<br />
            24h/24, dans plusieurs langues
          </p>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mb-8 w-full max-w-2xl relative">
            <FeatureCard icon="🌍" title="Multilingue" desc="Auto-détection" />
            <FeatureCard icon="📚" title="Catalog" desc="Produits & FAQs" />
            <FeatureCard icon="🎯" title="Persuasif" desc="Convertit + vend" />
          </div>

          <button
            onClick={() => setShowWizard(true)}
            className="px-8 py-3.5 rounded-xl text-sm font-bold transition relative"
            style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}
          >
            🚀 Configurer mon Agent IA
          </button>
        </div>
      )}

      {/* CASE 2: Configuré */}
      {isConfigured && (
        <div className="space-y-4">
          {/* Status Card */}
          <div className="rounded-2xl p-6 border"
               style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                     style={{
                       background: config.agent_active ? 'var(--grad-gold)' : 'var(--bg-input)',
                       boxShadow: config.agent_active ? 'var(--glow-gold)' : 'none',
                     }}>
                  🤖
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--fg-1)' }}>Mon Agent IA</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`w-2 h-2 rounded-full ${config.agent_active ? 'animate-pulse' : ''}`}
                          style={{
                            background: config.agent_active ? '#22c55e' : '#64748b',
                            boxShadow: config.agent_active ? '0 0 12px #22c55e' : 'none',
                          }}></span>
                    <span className="text-sm font-medium"
                          style={{ color: config.agent_active ? '#22c55e' : 'var(--fg-3)' }}>
                      {config.agent_active ? 'Actif - Répond aux clients' : 'Inactif'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleToggle}
                disabled={toggling}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                style={
                  config.agent_active
                    ? { background: 'rgba(239,68,68,.10)', color: '#ef4444', border: '1px solid rgba(239,68,68,.30)' }
                    : { background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }
                }
              >
                {toggling ? '...' : config.agent_active ? '⏸ Désactiver' : '▶ Activer'}
              </button>
            </div>

            {/* Config Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ConfigCell label="Mode" value={`${modeLabels[config.mode]?.emoji} ${modeLabels[config.mode]?.label}`} />
              <ConfigCell label="Secteur" value={businessLabels[config.business_type]} />
              <ConfigCell label="Ton" value={tonLabels[config.ton_voix]} />
              <ConfigCell label="Langue" value={langueLabels[config.langue_ia] || '🌍 Auto'} />
            </div>
          </div>

          {/* Stats Knowledge Base */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard icon="📦" value={produitsCount} label="Produits dans le catalog" onClick={() => setShowWizard(true)} />
            <StatCard icon="❓" value={faqsCount} label="FAQs configurées" onClick={() => setShowWizard(true)} />
          </div>

          {/* Action button */}
          <button
            onClick={() => setShowWizard(true)}
            className="w-full py-3 rounded-xl text-sm font-semibold transition"
            style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
          >
            ⚙️ Modifier la configuration
          </button>

          {/* User Prompt Preview */}
          {config.ai_prompt && (
            <div className="rounded-2xl p-6 border"
                 style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">🎯</span>
                <h3 className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>
                  Votre stratégie de vente
                </h3>
              </div>
              <p className="text-sm whitespace-pre-wrap p-4 rounded-xl border"
                 style={{
                   background: 'var(--bg-input)',
                   borderColor: 'var(--border-subtle)',
                   color: 'var(--fg-2)',
                 }}>
                {config.ai_prompt}
              </p>
            </div>
          )}
        </div>
      )}

      {/* WIZARD */}
      {showWizard && (
        <WizardAgent
          dark={true}
          onClose={() => setShowWizard(false)}
          onComplete={() => { setShowWizard(false); loadAll(); }}
        />
      )}

      {/* TEST MODAL */}
      {showTest && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
             style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl p-8 max-w-md w-full text-center border"
               style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-lg)' }}>
            <p className="text-5xl mb-4">💬</p>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--fg-1)' }}>Test en direct</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--fg-3)' }}>Module de test bientôt disponible!</p>
            <button
              onClick={() => setShowTest(false)}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold transition"
              style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="rounded-xl p-4 text-center border"
         style={{
           background: 'var(--bg-input)',
           borderColor: 'rgba(245,180,65,.15)',
         }}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-xs font-bold" style={{ color: 'var(--fg-1)' }}>{title}</p>
      <p className="text-xs mt-1" style={{ color: 'var(--fg-4)' }}>{desc}</p>
    </div>
  );
}

function ConfigCell({ label, value }) {
  return (
    <div className="rounded-xl p-4 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <p className="text-[10px] uppercase tracking-wider mb-1.5 font-medium" style={{ color: 'var(--fg-4)' }}>
        {label}
      </p>
      <p className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>{value}</p>
    </div>
  );
}

function StatCard({ icon, value, label, onClick }) {
  return (
    <div className="rounded-2xl p-6 border"
         style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
               style={{
                 background: 'linear-gradient(135deg, rgba(245,180,65,.22), rgba(245,180,65,.04))',
                 border: '1px solid rgba(245,180,65,.30)',
               }}>
            {icon}
          </div>
          <div>
            <p className="text-2xl font-extrabold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.02em' }}>
              {value}
            </p>
            <p className="text-xs" style={{ color: 'var(--fg-3)' }}>{label}</p>
          </div>
        </div>
      </div>
      <button onClick={onClick}
              className="text-xs font-semibold transition"
              style={{ color: 'var(--gold-300)' }}>
        Gérer →
      </button>
    </div>
  );
}