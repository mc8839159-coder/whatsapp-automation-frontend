export default function Step2BusinessType({ dark, formData, updateField }) {
  // Theme classes
  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bg2 = dark ? 'bg-gray-800'     : 'bg-gray-50';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';

  // ============================================
  // 8 SECTEURS D'ACTIVITÉ
  // ============================================
  const SECTEURS = [
    { id: 'ecommerce',  emoji: '🛍️', label: 'E-commerce',   desc: 'Boutique en ligne' },
    { id: 'restaurant', emoji: '🍕', label: 'Restaurant',    desc: 'Snack, café, fast-food' },
    { id: 'beaute',     emoji: '💄', label: 'Beauté',        desc: 'Salon, coiffure, soins' },
    { id: 'immobilier', emoji: '🏠', label: 'Immobilier',    desc: 'Location, vente' },
    { id: 'sante',      emoji: '⚕️', label: 'Santé',         desc: 'Clinique, pharmacie' },
    { id: 'education',  emoji: '📚', label: 'Éducation',     desc: 'École, cours, formation' },
    { id: 'services',   emoji: '🔧', label: 'Services',      desc: 'Plomberie, électricité...' },
    { id: 'autre',      emoji: '📦', label: 'Autre',         desc: 'Autre secteur' },
  ];

  // ============================================
  // 3 TONS DE VOIX
  // ============================================
  const TONS = [
    {
      id: 'professionnel',
      emoji: '👔',
      label: 'Professionnel',
      desc: 'Formel et expert',
      example: '« Bonjour, comment puis-je vous assister aujourd\'hui ? »',
    },
    {
      id: 'amical',
      emoji: '😊',
      label: 'Amical',
      desc: 'Chaleureux et proche',
      example: '« Salam ! 😊 Comment je peux t\'aider ? »',
    },
    {
      id: 'persuasif',
      emoji: '💼',
      label: 'Persuasif',
      desc: 'Commercial et vendeur',
      example: '« Bonjour ! J\'ai une offre exclusive pour vous 🎁 »',
    },
  ];

  // ============================================
  // 5 LANGUES
  // ============================================
  const LANGUES = [
    {
      id: 'auto',
      emoji: '🌍',
      label: 'Auto-détection',
      desc: 'Répond dans la langue du client',
      recommended: true,
    },
    { id: 'fr',     emoji: '🇫🇷', label: 'Français',       desc: 'Toujours en français' },
    { id: 'ar',     emoji: '🇲🇦', label: 'Darija',         desc: 'Marocaine darija' },
    { id: 'en',     emoji: '🇬🇧', label: 'English',        desc: 'Always in English' },
    { id: 'ar_std', emoji: '🇸🇦', label: 'العربية',        desc: 'Arabe standard' },
  ];

  return (
    <div className="space-y-8">
      {/* ============================================ */}
      {/* SECTION 1: SECTEUR D'ACTIVITÉ */}
      {/* ============================================ */}
      <div>
        <div className="mb-4">
          <h3 className={`text-lg font-bold ${t}`}>
            🏢 Quel est votre secteur ?
          </h3>
          <p className={`text-xs ${ts} mt-1`}>
            Aide l'IA à mieux comprendre votre activité
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {SECTEURS.map(s => {
            const isSelected = formData.business_type === s.id;

            return (
              <button
                key={s.id}
                onClick={() => updateField('business_type', s.id)}
                className={`relative text-center rounded-xl p-4 border-2 transition-all ${
                  isSelected
                    ? `border-emerald-500 ${dark ? 'bg-gray-800' : 'bg-emerald-50'} ring-2 ring-emerald-100`
                    : `${bd} ${bg} hover:border-emerald-300`
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                    ✓
                  </div>
                )}
                <div className="text-3xl mb-2">{s.emoji}</div>
                <p className={`text-sm font-semibold ${t}`}>{s.label}</p>
                <p className={`text-[10px] ${ts} mt-0.5 line-clamp-1`}>{s.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================ */}
      {/* SECTION 2: TON DE VOIX */}
      {/* ============================================ */}
      <div>
        <div className="mb-4">
          <h3 className={`text-lg font-bold ${t}`}>
            🎭 Quel ton de voix ?
          </h3>
          <p className={`text-xs ${ts} mt-1`}>
            Comment votre agent doit s'exprimer avec les clients
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {TONS.map(ton => {
            const isSelected = formData.ton_voix === ton.id;

            return (
              <button
                key={ton.id}
                onClick={() => updateField('ton_voix', ton.id)}
                className={`relative text-left rounded-xl p-4 border-2 transition-all ${
                  isSelected
                    ? `border-emerald-500 ${dark ? 'bg-gray-800' : 'bg-emerald-50'} ring-2 ring-emerald-100`
                    : `${bd} ${bg} hover:border-emerald-300`
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">
                    ✓
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{ton.emoji}</span>
                  <div>
                    <p className={`text-sm font-semibold ${t}`}>{ton.label}</p>
                    <p className={`text-[10px] ${ts}`}>{ton.desc}</p>
                  </div>
                </div>
                <div className={`${bg2} rounded-lg p-2.5 mt-2`}>
                  <p className={`text-xs italic ${ts}`}>
                    {ton.example}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================ */}
      {/* SECTION 3: LANGUE */}
      {/* ============================================ */}
      <div>
        <div className="mb-4">
          <h3 className={`text-lg font-bold ${t}`}>
            🌍 Langue de l'agent
          </h3>
          <p className={`text-xs ${ts} mt-1`}>
            Comment l'agent doit répondre aux messages
          </p>
        </div>

        <div className="space-y-2">
          {LANGUES.map(lang => {
            const isSelected = formData.langue_ia === lang.id;

            return (
              <button
                key={lang.id}
                onClick={() => updateField('langue_ia', lang.id)}
                className={`relative w-full text-left rounded-xl p-3.5 border-2 transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? `border-emerald-500 ${dark ? 'bg-gray-800' : 'bg-emerald-50'} ring-2 ring-emerald-100`
                    : `${bd} ${bg} hover:border-emerald-300`
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-2xl">{lang.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${t}`}>{lang.label}</p>
                      {lang.recommended && (
                        <span className="bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                          ⭐ Recommandé
                        </span>
                      )}
                    </div>
                    <p className={`text-xs ${ts} mt-0.5`}>{lang.desc}</p>
                  </div>
                </div>

                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500'
                    : `${dark ? 'border-gray-600' : 'border-gray-300'}`
                }`}>
                  {isSelected && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================ */}
      {/* INFO BANNER */}
      {/* ============================================ */}
      <div className={`${bg2} rounded-xl p-4 flex items-start gap-3`}>
        <span className="text-xl">💡</span>
        <div>
          <p className={`text-xs font-medium ${t}`}>Pourquoi "Auto-détection" ?</p>
          <p className={`text-xs ${ts} mt-0.5 leading-relaxed`}>
            Si un client écrit en français → l'agent répond en français.
            Si en darija → en darija. Si en anglais → en anglais.
            <strong className={t}> 100% naturel pour vos clients.</strong>
          </p>
        </div>
      </div>
    </div>
  );
}