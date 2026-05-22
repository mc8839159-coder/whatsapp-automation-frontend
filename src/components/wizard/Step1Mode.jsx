export default function Step1Mode({ dark, formData, updateField }) {
  // Theme classes
  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bg2 = dark ? 'bg-gray-800'     : 'bg-gray-50';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';

  const MODES = [
    {
      id: 'ecommerce',
      emoji: '🛒',
      title: 'E-commerce',
      subtitle: 'Vente de produits',
      description: 'Idéal pour vendre des produits en ligne. L\'agent présente votre catalogue, répond aux questions sur les prix, et guide les clients vers l\'achat.',
      features: [
        'Catalogue produits',
        'Gestion commandes',
        'Promotions auto',
        'Suivi panier',
      ],
      gradient: 'from-blue-400 to-blue-600',
      shadow: 'shadow-blue-200',
    },
    {
      id: 'chat',
      emoji: '💬',
      title: 'Chat Support',
      subtitle: 'Service client',
      description: 'Parfait pour le support client. L\'agent répond aux questions fréquentes, gère les réclamations et oriente vers vos services.',
      features: [
        'Réponses FAQs',
        'Support 24/7',
        'Multi-langues',
        'Escalade humain',
      ],
      gradient: 'from-emerald-400 to-emerald-600',
      shadow: 'shadow-emerald-200',
    },
    {
      id: 'rendezvous',
      emoji: '📅',
      title: 'Rendez-vous',
      subtitle: 'Réservations',
      description: 'Conçu pour la prise de rendez-vous. L\'agent vérifie disponibilités, confirme les créneaux et envoie des rappels.',
      features: [
        'Calendrier intégré',
        'Confirmations auto',
        'Rappels SMS',
        'Annulations',
      ],
      gradient: 'from-purple-400 to-purple-600',
      shadow: 'shadow-purple-200',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 text-center">
        <h3 className={`text-2xl font-bold mb-2 ${t}`}>
          Quel type d'agent voulez-vous créer ?
        </h3>
        <p className={`text-sm ${ts}`}>
          Choisissez le mode qui correspond le mieux à votre activité
        </p>
      </div>

      {/* 3 Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MODES.map(mode => {
          const isSelected = formData.mode === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => updateField('mode', mode.id)}
              className={`relative text-left rounded-2xl p-5 border-2 transition-all ${
                isSelected
                  ? `border-emerald-500 ${dark ? 'bg-gray-800' : 'bg-emerald-50'} ring-4 ring-emerald-100 scale-[1.02]`
                  : `${bd} ${bg} hover:border-emerald-300`
              }`}
            >
              {/* Check Badge */}
              {isSelected && (
                <div className="absolute top-3 right-3 w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                  ✓
                </div>
              )}

              {/* Icon */}
              <div className={`w-16 h-16 bg-gradient-to-br ${mode.gradient} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg ${mode.shadow}`}>
                {mode.emoji}
              </div>

              {/* Title */}
              <h4 className={`text-lg font-bold mb-1 ${t}`}>
                {mode.title}
              </h4>
              <p className={`text-xs ${ts} mb-3 font-medium uppercase tracking-wide`}>
                {mode.subtitle}
              </p>

              {/* Description */}
              <p className={`text-sm ${ts} mb-4 leading-relaxed`}>
                {mode.description}
              </p>

              {/* Features */}
              <div className="space-y-1.5">
                {mode.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-emerald-500 text-xs">✓</span>
                    <span className={`text-xs ${ts}`}>{feat}</span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Info bottom */}
      <div className={`mt-6 ${bg2} rounded-xl p-4 flex items-start gap-3`}>
        <span className="text-xl">💡</span>
        <div>
          <p className={`text-xs font-medium ${t}`}>Vous hésitez ?</p>
          <p className={`text-xs ${ts} mt-0.5`}>
            Vous pourrez changer ce mode à tout moment dans les paramètres de votre agent.
          </p>
        </div>
      </div>
    </div>
  );
}