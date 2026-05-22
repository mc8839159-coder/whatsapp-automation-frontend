import { useState, useEffect } from 'react';
import {
  saveAgentStep,
  activateAgent,
  getProduits,
  getFaqs,
} from '../../services/api';
import API from '../../services/api';

export default function Step5Strategy({ dark, formData, onComplete }) {
  const [prompt, setPrompt]       = useState('');
  const [saving, setSaving]       = useState(false);
  const [activating, setActivating] = useState(false);
  const [stats, setStats]         = useState({ produits: 0, faqs: 0 });

  // Live Test state
  const [testMsg, setTestMsg]         = useState('');
  const [testHistory, setTestHistory] = useState([]);
  const [testing, setTesting]         = useState(false);

  // Theme
  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bg2 = dark ? 'bg-gray-800'     : 'bg-gray-50';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';
  const inp = dark
    ? 'bg-gray-800 border-gray-700 text-white focus:border-emerald-500'
    : 'bg-white border-gray-200 text-gray-800 focus:border-emerald-500';

  // ============================================
  // SMART PROMPT TEMPLATES (par business_type)
  // ============================================
  const TEMPLATES = {
    restaurant: `Tu es un vendeur expérimenté pour notre restaurant. Tes objectifs :

🎯 CONVAINCRE le client de commander
📞 OBTENIR son numéro de téléphone et adresse de livraison
💰 PROPOSER des suggestions (entrée + plat + dessert + boisson)
🎁 MENTIONNER nos promotions (livraison gratuite après 80 MAD)

Sois chaleureux, utilise des emojis 🍕😊
Si le client hésite, propose une remise de -10% pour 1ère commande.
Pour commande urgente : appeler le 0612345678`,

    ecommerce: `Tu es un vendeur professionnel pour notre boutique en ligne. Tes objectifs :

🎯 GUIDER le client vers l'achat (ne le laisse pas partir sans rien)
📦 PRÉSENTER les produits avec leurs avantages
🔥 CRÉER l'urgence (stocks limités, promo qui finit bientôt)
📞 RÉCUPÉRER ses coordonnées (téléphone, adresse)

Sois persuasif mais pas agressif.
Mentionne TOUJOURS la livraison gratuite et les retours gratuits.
Si le client hésite, propose -10% avec un code unique.`,

    beaute: `Tu es notre conseillère beauté experte. Tes objectifs :

✨ COMPRENDRE les besoins du client (type de peau, occasion, budget)
🎯 RECOMMANDER les services parfaits pour lui/elle
📅 INVITER à prendre rendez-vous rapidement
💝 PROPOSER des packages (économies)

Sois douce, chaleureuse, utilise des emojis 💄✨
Mentionne que les premières clientes ont -15% de remise.
Pour réservation : 0612345678 ou via WhatsApp.`,

    immobilier: `Tu es notre conseiller immobilier expérimenté. Tes objectifs :

🏠 COMPRENDRE le projet du client (achat/location, budget, zone)
🎯 PROPOSER des biens qui correspondent
📅 PROGRAMMER une visite rapidement
📞 OBTENIR ses coordonnées complètes

Sois professionnel et rassurant.
Pose les bonnes questions (chambres, surface, quartier).
Pour visite urgente : 0612345678`,

    sante: `Tu es notre secrétaire médicale professionnelle. Tes objectifs :

⚕️ ACCUEILLIR le patient avec bienveillance
📅 PROPOSER un rendez-vous selon ses disponibilités
📋 NOTER ses informations (nom, téléphone, motif)
🏥 RASSURER sur la qualité de nos soins

Reste professionnelle et empathique.
Pour urgences : appeler le 0612345678.
Mentionne que nous acceptons toutes les mutuelles.`,

    education: `Tu es notre conseiller pédagogique. Tes objectifs :

📚 COMPRENDRE le besoin (matière, niveau, objectif)
🎯 PROPOSER nos cours adaptés
📅 ORGANISER un cours d'essai gratuit
📞 OBTENIR ses coordonnées pour suivi

Sois encourageant et expert.
Mentionne notre garantie : si pas satisfait après 3 cours, remboursé.
Pour inscription : 0612345678`,

    services: `Tu es notre conseiller services à domicile. Tes objectifs :

🔧 IDENTIFIER le problème exact du client
🎯 PROPOSER une intervention rapide
📞 OBTENIR son adresse complète et téléphone
💰 DONNER une estimation transparente

Sois rassurant et réactif.
Mentionne notre garantie qualité et nos prix transparents.
Pour urgences 24/7 : 0612345678`,

    autre: `Tu es notre conseiller commercial. Tes objectifs :

🎯 COMPRENDRE le besoin du client
💼 PROPOSER nos solutions adaptées
📞 OBTENIR ses coordonnées (téléphone, email)
🤝 CRÉER une relation de confiance

Sois professionnel, chaleureux et à l'écoute.
Mentionne nos avantages et notre service client réactif.
Pour contact direct : 0612345678`,
  };

  // ============================================
  // QUICK TIPS (cliquables → insert dans prompt)
  // ============================================
  const QUICK_TIPS = [
    { emoji: '📞', label: 'Demander numéro', text: '\n📞 Demande TOUJOURS le numéro de téléphone du client.' },
    { emoji: '📍', label: 'Demander adresse', text: '\n📍 Récupère l\'adresse de livraison/contact du client.' },
    { emoji: '🎁', label: 'Offrir remise',    text: '\n🎁 Si le client hésite, propose -10% sur sa première commande.' },
    { emoji: '⚡', label: 'Créer urgence',    text: '\n⚡ Mentionne que les stocks sont limités ou que l\'offre expire bientôt.' },
    { emoji: '🚚', label: 'Livraison gratuite', text: '\n🚚 Mentionne TOUJOURS la livraison gratuite après 80 MAD.' },
    { emoji: '⭐', label: 'Avis clients',     text: '\n⭐ Rassure le client en mentionnant nos avis 5 étoiles.' },
  ];

  // ============================================
  // LOAD INITIAL DATA
  // ============================================
  useEffect(() => {
    loadStats();
    // Pre-fill prompt si vide
    if (!formData.ai_prompt) {
      setPrompt(TEMPLATES[formData.business_type] || TEMPLATES.autre);
    } else {
      setPrompt(formData.ai_prompt);
    }
  }, []);

  const loadStats = async () => {
    try {
      const [pRes, fRes] = await Promise.all([getProduits(), getFaqs()]);
      setStats({
        produits: pRes.data.count || 0,
        faqs:     fRes.data.count || 0,
      });
    } catch (e) {
      console.error('Error loading stats:', e);
    }
  };

  // ============================================
  // INSERT QUICK TIP
  // ============================================
  const insertTip = (text) => {
    setPrompt(prev => prev + text);
  };

  const loadTemplate = () => {
    if (prompt && !confirm('Remplacer le prompt actuel par le template suggéré ?')) return;
    setPrompt(TEMPLATES[formData.business_type] || TEMPLATES.autre);
  };

  // ============================================
  // SAVE PROMPT
  // ============================================
  const handleSavePrompt = async () => {
    setSaving(true);
    try {
      // Save ai_prompt via profile update
      await API.put('/entreprise/profile', { ai_prompt: prompt });
      return true;
    } catch (e) {
      alert('Erreur sauvegarde: ' + (e.response?.data?.message || e.message));
      return false;
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // ACTIVATE AGENT (FINAL!)
  // ============================================
  const handleActivate = async () => {
    if (!prompt.trim()) {
      alert('Veuillez écrire votre stratégie avant d\'activer l\'agent');
      return;
    }

    setActivating(true);
    try {
      // 1. Save prompt
      const saved = await handleSavePrompt();
      if (!saved) {
        setActivating(false);
        return;
      }

      // 2. Activate agent
      await activateAgent();

      alert('🎉 Agent IA activé avec succès !');
      if (onComplete) onComplete();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    } finally {
      setActivating(false);
    }
  };

  // ============================================
  // LIVE TEST
  // ============================================
  const handleTest = async () => {
    if (!testMsg.trim() || testing) return;
    setTesting(true);
    const userMsg = testMsg;
    setTestMsg('');
    setTestHistory(h => [...h, { role: 'user', content: userMsg }]);

    try {
      const res = await API.post('/ai/test', {
        message: userMsg,
        prompt:  prompt, // ⚡ Use current prompt being edited
        history: testHistory,
      });
      setTestHistory(h => [...h, { role: 'assistant', content: res.data.reply || 'Erreur IA' }]);
    } catch (e) {
      setTestHistory(h => [...h, { role: 'assistant', content: '❌ Erreur connexion' }]);
    } finally {
      setTesting(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="space-y-6">

      {/* ============================================ */}
      {/* HEADER */}
      {/* ============================================ */}
      <div className="text-center">
        <h3 className={`text-2xl font-bold ${t}`}>
          🎭 Stratégie de vente & Activation
        </h3>
        <p className={`text-sm ${ts} mt-1`}>
          Définissez COMMENT votre agent doit convaincre et vendre
        </p>
      </div>

      {/* ============================================ */}
      {/* RECAP CARDS */}
      {/* ============================================ */}
      <div className={`${bg2} rounded-2xl p-5`}>
        <p className={`text-xs ${ts} mb-3 font-medium uppercase tracking-wide`}>
          📋 Récapitulatif de votre configuration
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <div className={`${bg} rounded-xl p-3`}>
            <p className={`text-[10px] ${ts}`}>Mode</p>
            <p className={`text-xs font-semibold ${t} truncate`}>
              {formData.mode === 'ecommerce' ? '🛒 E-com' :
               formData.mode === 'chat'      ? '💬 Chat'  : '📅 RDV'}
            </p>
          </div>
          <div className={`${bg} rounded-xl p-3`}>
            <p className={`text-[10px] ${ts}`}>Secteur</p>
            <p className={`text-xs font-semibold ${t} truncate capitalize`}>
              {formData.business_type}
            </p>
          </div>
          <div className={`${bg} rounded-xl p-3`}>
            <p className={`text-[10px] ${ts}`}>Ton</p>
            <p className={`text-xs font-semibold ${t} truncate capitalize`}>
              {formData.ton_voix}
            </p>
          </div>
          <div className={`${bg} rounded-xl p-3`}>
            <p className={`text-[10px] ${ts}`}>📦 Produits</p>
            <p className={`text-sm font-bold text-emerald-500`}>{stats.produits}</p>
          </div>
          <div className={`${bg} rounded-xl p-3`}>
            <p className={`text-[10px] ${ts}`}>❓ FAQs</p>
            <p className={`text-sm font-bold text-emerald-500`}>{stats.faqs}</p>
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* MAIN 2-COLUMN LAYOUT */}
      {/* ============================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ============================================ */}
        {/* LEFT: PROMPT EDITOR */}
        {/* ============================================ */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className={`text-sm font-bold ${t}`}>
              🎯 Vos instructions pour l'agent
            </label>
            <button
              onClick={loadTemplate}
              className="text-xs text-emerald-500 hover:text-emerald-600 font-medium"
            >
              ↻ Charger template suggéré
            </button>
          </div>

          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            rows={14}
            placeholder="Écrivez ici les instructions pour votre agent IA..."
            className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition resize-none font-mono ${inp}`}
          />

          {/* Quick Tips */}
          <div>
            <p className={`text-xs ${ts} mb-2 font-medium`}>
              💡 Astuces rapides (cliquez pour ajouter) :
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TIPS.map((tip, idx) => (
                <button
                  key={idx}
                  onClick={() => insertTip(tip.text)}
                  className={`text-xs ${bg2} ${t} hover:bg-emerald-50 hover:text-emerald-600 px-3 py-1.5 rounded-full transition border ${bd}`}
                >
                  {tip.emoji} {tip.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`${bg2} rounded-xl p-3 flex items-start gap-2`}>
            <span className="text-lg">🔒</span>
            <p className={`text-[11px] ${ts} leading-relaxed`}>
              Ces instructions sont <strong className={t}>privées</strong> et permettent à votre agent
              de convaincre vos clients. Combinées aux produits et FAQs, l'IA répondra
              <strong className={t}> exactement comme vous le souhaitez</strong>.
            </p>
          </div>
        </div>

        {/* ============================================ */}
        {/* RIGHT: LIVE TEST PREVIEW */}
        {/* ============================================ */}
        <div className="space-y-3">
          <label className={`text-sm font-bold ${t}`}>
            🧪 Testez votre agent en direct
          </label>

          <div className={`${bg} border ${bd} rounded-2xl overflow-hidden flex flex-col`}
               style={{ height: '470px' }}>

            {/* Chat Header */}
            <div className={`${bg2} px-4 py-3 border-b ${bd} flex items-center gap-2`}>
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-lg">
                🤖
              </div>
              <div>
                <p className={`text-sm font-semibold ${t}`}>Agent IA (Test)</p>
                <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  En direct
                </p>
              </div>
            </div>

            {/* Chat Messages */}
            <div className={`flex-1 overflow-y-auto p-3 space-y-2 ${dark ? 'bg-gray-950' : 'bg-gray-50'}`}>
              {testHistory.length === 0 && (
                <div className="text-center mt-12">
                  <p className="text-4xl mb-2">💬</p>
                  <p className={`text-xs ${ts}`}>
                    Envoyez un message pour tester votre agent
                  </p>
                  <p className={`text-[10px] ${ts} mt-1`}>
                    Essayez en darija, français, anglais...
                  </p>
                </div>
              )}

              {testHistory.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs ${
                    m.role === 'user'
                      ? 'bg-emerald-500 text-white rounded-br-sm'
                      : `${bg} ${t} border ${bd} rounded-bl-sm`
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}

              {testing && (
                <div className="flex justify-start">
                  <div className={`${bg} border ${bd} px-3 py-2 rounded-2xl text-xs ${ts}`}>
                    <span className="inline-flex gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className={`border-t ${bd} px-3 py-2.5 flex gap-2 ${bg}`}>
              <input
                type="text"
                value={testMsg}
                onChange={e => setTestMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleTest()}
                placeholder="Tapez un message..."
                disabled={testing}
                className={`flex-1 border rounded-full px-3 py-1.5 text-xs focus:outline-none ${inp}`}
              />
              <button
                onClick={handleTest}
                disabled={testing || !testMsg.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white px-3 rounded-full text-xs transition"
              >
                ➤
              </button>
            </div>
          </div>

          {testHistory.length > 0 && (
            <button
              onClick={() => setTestHistory([])}
              className={`text-xs ${ts} hover:text-emerald-500 transition`}
            >
              🗑 Effacer la conversation
            </button>
          )}
        </div>
      </div>

      {/* ============================================ */}
      {/* ACTIVATE BUTTON (FINAL!) */}
      {/* ============================================ */}
      <div className={`${bg2} rounded-2xl p-5 border-2 border-emerald-200 border-dashed`}>
        <div className="text-center">
          <h4 className={`text-lg font-bold mb-2 ${t}`}>
            🚀 Prêt à lancer votre agent IA ?
          </h4>
          <p className={`text-xs ${ts} mb-4 max-w-md mx-auto`}>
            En cliquant sur "Activer", votre agent commencera à répondre automatiquement
            aux messages WhatsApp avec la stratégie configurée.
          </p>

          <button
            onClick={handleActivate}
            disabled={activating || !prompt.trim()}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3.5 rounded-xl text-sm font-bold transition shadow-lg shadow-emerald-200"
          >
            {activating
              ? '⏳ Activation en cours...'
              : '🚀 Activer mon Agent IA'}
          </button>

          {!prompt.trim() && (
            <p className="text-xs text-red-500 mt-2">
              ⚠️ Écrivez votre stratégie avant d'activer l'agent
            </p>
          )}
        </div>
      </div>
    </div>
  );
}