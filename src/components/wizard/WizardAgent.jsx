import { useState, useEffect } from 'react';
import { getAgentConfig, saveAgentStep, activateAgent } from '../../services/api';
import API from '../../services/api';

import Step1Mode from './Step1Mode';
import Step2BusinessType from './Step2BusinessType';
import Step3Produits from './Step3Produits';
import Step4FAQs from './Step4FAQs';
import Step5Strategy from './Step5Strategy';

const STEPS = [
  { num: 1, title: 'Mode',      desc: 'Type d\'agent' },
  { num: 2, title: 'Activité',  desc: 'Secteur & ton' },
  { num: 3, title: 'Produits',  desc: 'Catalogue' },
  { num: 4, title: 'FAQs',      desc: 'Questions / Réponses' },
  { num: 5, title: 'Stratégie', desc: 'Activation' },
];

export default function WizardAgent({ onClose, onComplete }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [activating, setActivating]   = useState(false);
  const [formData, setFormData]       = useState({
    mode: 'chat',
    business_type: 'autre',
    ton_voix: 'amical',
    langue_ia: 'auto',
    ai_prompt: '',
  });

  useEffect(() => { loadExistingConfig(); }, []);

  const loadExistingConfig = async () => {
    setLoading(true);
    try {
      const res = await getAgentConfig();
      const cfg = res.data.config;
      setFormData({
        mode: cfg.mode || 'chat',
        business_type: cfg.business_type || 'autre',
        ton_voix: cfg.ton_voix || 'amical',
        langue_ia: cfg.langue_ia || 'auto',
        ai_prompt: cfg.ai_prompt || '',
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    if (saving) return;
    if (currentStep === 1 || currentStep === 2) {
      setSaving(true);
      try {
        const payload = { step: currentStep };
        if (currentStep === 1) {
          payload.mode = formData.mode;
        } else if (currentStep === 2) {
          payload.business_type = formData.business_type;
          payload.ton_voix      = formData.ton_voix;
          payload.langue_ia     = formData.langue_ia;
        }
        await saveAgentStep(payload);
      } catch (e) {
        alert('Erreur de sauvegarde: ' + (e.response?.data?.message || e.message));
        setSaving(false);
        return;
      } finally { setSaving(false); }
    }
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };
  const handleStepClick = (stepNum) => { if (stepNum < currentStep) setCurrentStep(stepNum); };

  const handleFinalActivate = async () => {
    if (!formData.ai_prompt || !formData.ai_prompt.trim()) {
      alert('⚠️ Veuillez écrire votre stratégie de vente dans l\'étape 5 avant d\'activer l\'agent');
      return;
    }
    setActivating(true);
    try {
      await API.put('/entreprise/profile', { ai_prompt: formData.ai_prompt });
      await activateAgent();
      alert('🎉 Agent IA activé avec succès !');
      if (onComplete) onComplete();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    } finally { setActivating(false); }
  };

  const renderStep = () => {
    const stepProps = { dark: true, formData, updateField };
    switch (currentStep) {
      case 1: return <Step1Mode {...stepProps} />;
      case 2: return <Step2BusinessType {...stepProps} />;
      case 3: return <Step3Produits {...stepProps} />;
      case 4: return <Step4FAQs {...stepProps} />;
      case 5: return <Step5Strategy {...stepProps} onComplete={onComplete} />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
           style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
        <div className="rounded-2xl p-12 flex flex-col items-center border"
             style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}>
          <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mb-4"
               style={{ borderColor: 'var(--gold-400)', borderTopColor: 'transparent' }}></div>
          <p style={{ color: 'var(--fg-3)' }}>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 overflow-y-auto"
         style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', fontFamily: 'var(--font-sans)' }}>
      <div className="rounded-2xl w-full max-w-5xl my-8 flex flex-col border"
           style={{
             background: 'var(--bg-elevated)',
             borderColor: 'var(--border-strong)',
             boxShadow: 'var(--shadow-lg)',
             maxHeight: '95vh',
           }}>

        {/* HEADER */}
        <div className="px-6 pt-6 pb-4 border-b" style={{ borderColor: 'var(--border-strong)' }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                   style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold-soft)' }}>
                🤖
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--fg-1)' }}>
                  Configuration Agent IA
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>
                  Étape {currentStep} sur 5 — <span style={{ color: 'var(--gold-300)' }}>{STEPS[currentStep - 1].desc}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition border"
              style={{
                background: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
                color: 'var(--fg-3)',
              }}
            >
              ✕
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-2">
            {STEPS.map((step, idx) => {
              const isActive    = step.num === currentStep;
              const isCompleted = step.num < currentStep;
              const isClickable = step.num < currentStep;

              return (
                <div key={step.num} className="flex items-center flex-1">
                  <button
                    onClick={() => handleStepClick(step.num)}
                    disabled={!isClickable}
                    className={`flex items-center gap-2.5 flex-1 transition ${
                      isClickable ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition shrink-0"
                         style={{
                           background: isCompleted || isActive ? 'var(--grad-gold)' : 'var(--bg-input)',
                           color: isCompleted || isActive ? '#1a1208' : 'var(--fg-4)',
                           boxShadow: isActive ? 'var(--glow-gold-soft)' : 'none',
                           border: !isCompleted && !isActive ? '1px solid var(--border-strong)' : 'none',
                         }}>
                      {isCompleted ? '✓' : step.num}
                    </div>

                    <div className="hidden md:block">
                      <p className="text-xs font-bold"
                         style={{ color: isActive || isCompleted ? 'var(--fg-1)' : 'var(--fg-4)' }}>
                        {step.title}
                      </p>
                    </div>
                  </button>

                  {idx < STEPS.length - 1 && (
                    <div className="h-[2px] flex-1 mx-2 transition rounded-full"
                         style={{
                           background: isCompleted ? 'var(--grad-gold)' : 'var(--border-strong)',
                         }}></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderStep()}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t flex items-center justify-between"
             style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
          <button
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition border disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: 'var(--bg-input)',
              borderColor: 'var(--border-strong)',
              color: 'var(--fg-2)',
            }}
          >
            ← Précédent
          </button>

          <p className="text-xs font-medium" style={{ color: 'var(--fg-4)' }}>
            Étape <span style={{ color: 'var(--gold-300)' }}>{currentStep}</span> / 5
          </p>

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50"
              style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}
            >
              {saving ? 'Sauvegarde...' : 'Suivant →'}
            </button>
          ) : (
            <button
              onClick={handleFinalActivate}
              disabled={activating}
              className="px-8 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50"
              style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}
            >
              {activating ? '⏳ Activation...' : '🚀 Activer mon Agent IA'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}