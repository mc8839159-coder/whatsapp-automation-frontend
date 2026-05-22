import { useState } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api';

export default function AdminSettings({ currentUser }) {
  const [tab, setTab] = useState('profile');

  // Password change form
  const [pwdForm, setPwdForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [pwdLoading, setPwdLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!pwdForm.current_password || !pwdForm.new_password) {
      alert('Tous les champs sont requis');
      return;
    }
    if (pwdForm.new_password.length < 6) {
      alert('Nouveau mot de passe min 6 caractères');
      return;
    }
    if (pwdForm.new_password !== pwdForm.confirm_password) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    setPwdLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/change-password`, {
        current_password: pwdForm.current_password,
        new_password: pwdForm.new_password,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('✅ Mot de passe changé avec succès');
      setPwdForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto" style={{ fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: 'var(--gold-400)' }}>
          Configuration
        </p>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg-1)', letterSpacing: '-0.01em' }}>
          Paramètres
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--fg-3)' }}>
          Gérer votre compte et les paramètres de la plateforme
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b" style={{ borderColor: 'var(--border-strong)' }}>
        {[
          { id: 'profile',  label: '👤 Profil',      desc: 'Votre compte admin' },
          { id: 'security', label: '🔒 Sécurité',    desc: 'Mot de passe' },
          { id: 'platform', label: '🎨 Plateforme', desc: 'Paramètres globaux' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
                  className="px-4 py-3 text-sm font-semibold transition relative"
                  style={{
                    color: tab === t.id ? 'var(--gold-300)' : 'var(--fg-3)',
                  }}>
            {t.label}
            {tab === t.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5"
                   style={{ background: 'var(--gold-400)' }}></div>
            )}
          </button>
        ))}
      </div>

      {/* ============ PROFILE TAB ============ */}
      {tab === 'profile' && (
        <div className="space-y-6">
          {/* Profile card */}
          <div className="rounded-2xl p-6 border"
               style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
            <div className="flex items-center gap-5 mb-6">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold"
                   style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}>
                {(currentUser?.name || 'A')[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: 'var(--fg-1)' }}>{currentUser?.name || 'Admin'}</h2>
                <p className="text-sm" style={{ color: 'var(--fg-3)' }}>{currentUser?.email}</p>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full mt-2"
                      style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444' }}>
                  🛡 Administrateur
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <InfoBox label="Nom"        value={currentUser?.name || 'Admin'} icon="👤" />
              <InfoBox label="Email"      value={currentUser?.email || ''} icon="📧" />
              <InfoBox label="Rôle"       value="Super Admin" icon="🛡" />
              <InfoBox label="Créé le"    value={currentUser?.created_at ? new Date(currentUser.created_at).toLocaleDateString('fr-FR') : 'N/A'} icon="📅" />
              <InfoBox label="Plateforme" value="ChatFlow AI" icon="🚀" />
              <InfoBox label="Version"    value="1.0.0" icon="📦" />
            </div>
          </div>
        </div>
      )}

      {/* ============ SECURITY TAB ============ */}
      {tab === 'security' && (
        <div className="space-y-6">
          <div className="rounded-2xl p-6 border"
               style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
            <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--fg-1)' }}>
              🔒 Changer le mot de passe
            </h2>
            <p className="text-xs mb-6" style={{ color: 'var(--fg-3)' }}>
              Mettre à jour votre mot de passe administrateur
            </p>

            <div className="space-y-4 max-w-md">
              <FormField
                label="Mot de passe actuel *"
                type="password"
                value={pwdForm.current_password}
                onChange={v => setPwdForm({ ...pwdForm, current_password: v })}
                placeholder="••••••••"
              />
              <FormField
                label="Nouveau mot de passe *"
                type="password"
                value={pwdForm.new_password}
                onChange={v => setPwdForm({ ...pwdForm, new_password: v })}
                placeholder="Min 6 caractères"
              />
              <FormField
                label="Confirmer le nouveau mot de passe *"
                type="password"
                value={pwdForm.confirm_password}
                onChange={v => setPwdForm({ ...pwdForm, confirm_password: v })}
                placeholder="••••••••"
              />

              <button onClick={handleChangePassword} disabled={pwdLoading}
                      className="w-full py-3 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                      style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}>
                {pwdLoading ? '⏳ Changement...' : '🔒 Changer le mot de passe'}
              </button>
            </div>
          </div>

          {/* Security tips */}
          <div className="rounded-2xl p-5 border"
               style={{ background: 'rgba(245,180,65,.06)', borderColor: 'rgba(245,180,65,.30)' }}>
            <p className="text-sm font-bold mb-2" style={{ color: 'var(--gold-300)' }}>
              💡 Conseils de sécurité
            </p>
            <ul className="text-xs space-y-1" style={{ color: 'var(--fg-3)' }}>
              <li>• Utilisez un mot de passe d'au moins 12 caractères</li>
              <li>• Mélangez majuscules, minuscules, chiffres et symboles</li>
              <li>• Ne réutilisez pas un mot de passe d'un autre compte</li>
              <li>• Changez votre mot de passe régulièrement</li>
            </ul>
          </div>
        </div>
      )}

      {/* ============ PLATFORM TAB ============ */}
      {tab === 'platform' && (
        <div className="space-y-6">
          <div className="rounded-2xl p-6 border"
               style={{ background: 'var(--bg-card)', borderColor: 'var(--border-strong)' }}>
            <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--fg-1)' }}>
              🎨 Paramètres de la plateforme
            </h2>
            <p className="text-xs mb-6" style={{ color: 'var(--fg-3)' }}>
              Configuration globale de ChatFlow AI
            </p>

            <div className="space-y-3">
              <SettingRow icon="🏢" label="Nom plateforme" value="ChatFlow AI" />
              <SettingRow icon="🎨" label="Thème" value="Dark + Gold (default)" />
              <SettingRow icon="🌐" label="Langue par défaut" value="Français" />
              <SettingRow icon="🤖" label="AI Engine primaire" value="Ollama qwen2.5:1.5b" />
              <SettingRow icon="☁️" label="AI Engine fallback" value="Groq llama-3.3-70b" />
              <SettingRow icon="💬" label="WhatsApp Provider" value="Baileys (multi-session)" />
              <SettingRow icon="💾" label="Database" value="MySQL 8" />
              <SettingRow icon="📁" label="Storage" value="Local filesystem" />
            </div>
          </div>

          {/* Future features */}
          <div className="rounded-2xl p-5 border"
               style={{ background: 'rgba(59,130,246,.06)', borderColor: 'rgba(59,130,246,.30)' }}>
            <p className="text-sm font-bold mb-2" style={{ color: '#3b82f6' }}>
              🚀 Bientôt disponible
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs" style={{ color: 'var(--fg-3)' }}>
              <div>• Personnalisation du logo</div>
              <div>• Email templates</div>
              <div>• Notifications push</div>
              <div>• Audit log complet</div>
              <div>• 2FA pour admins</div>
              <div>• Backup automatique</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value, icon }) {
  return (
    <div className="rounded-xl p-3 border"
         style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">{icon}</span>
        <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--fg-4)' }}>
          {label}
        </p>
      </div>
      <p className="text-sm font-bold" style={{ color: 'var(--fg-1)' }}>{value}</p>
    </div>
  );
}

function SettingRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0"
         style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="flex items-center gap-3">
        <span className="text-lg">{icon}</span>
        <p className="text-sm font-medium" style={{ color: 'var(--fg-2)' }}>{label}</p>
      </div>
      <p className="text-sm font-mono" style={{ color: 'var(--gold-300)' }}>{value}</p>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg-3)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl px-4 py-2.5 text-sm outline-none border transition"
        style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--fg-1)' }}
        onFocus={(e) => { e.target.style.borderColor = 'var(--gold-400)'; e.target.style.boxShadow = '0 0 0 3px rgba(245,180,65,.18)'; }}
        onBlur={(e) => { e.target.style.borderColor = 'var(--border-strong)'; e.target.style.boxShadow = 'none'; }}
      />
    </div>
  );
}