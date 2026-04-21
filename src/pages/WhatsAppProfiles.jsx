import { useEffect, useState } from 'react';

export default function WhatsAppProfiles() {
  const [status, setStatus]   = useState('loading');
  const [qrCode, setQrCode]   = useState(null);
  const [profiles, setProfiles] = useState([]);

  const checkStatus = async () => {
    try {
      const res = await fetch('http://localhost:3001/qr');
      const data = await res.json();
      setStatus(data.status);
      if (data.status === 'qr') setQrCode(data.qr);
      if (data.status === 'connected') {
        setProfiles([{
          id: 1,
          name: 'WhatsApp Business',
          phone: 'Connecté',
          status: 'connected',
        }]);
      }
    } catch (e) {
      setStatus('error');
    }
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full bg-gray-950">

      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Profils WhatsApp</h1>
          <p className="text-gray-500 text-sm">Gérez plusieurs connexions WhatsApp</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={checkStatus}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition border border-gray-700"
          >
            🔄 Actualiser
          </button>
          <button className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm transition">
            + Ajouter un profil
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto">

          {status === 'connected' ? (
            /* Connected */
            <div className="grid grid-cols-2 gap-4">
              {profiles.map(p => (
                <div key={p.id} className="bg-gray-900 border border-emerald-500/30 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-2xl">
                      📱
                    </div>
                    <div>
                      <p className="text-white font-semibold">{p.name}</p>
                      <p className="text-gray-500 text-sm">{p.phone}</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-emerald-400 text-xs font-medium">Connecté</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-gray-800 rounded-lg p-2 text-center">
                      <p className="text-white font-bold text-lg">0</p>
                      <p className="text-gray-500 text-xs">Messages</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-2 text-center">
                      <p className="text-white font-bold text-lg">0</p>
                      <p className="text-gray-500 text-xs">Envoyés</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-2 text-center">
                      <p className="text-white font-bold text-lg">0</p>
                      <p className="text-gray-500 text-xs">Reçus</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-xs transition">
                      ⚙️ Paramètres
                    </button>
                    <button className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 rounded-lg text-xs transition">
                      🔌 Déconnecter
                    </button>
                  </div>
                </div>
              ))}
            </div>

          ) : status === 'qr' ? (
            /* QR Code */
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 flex flex-col items-center">
              <h2 className="text-white font-bold text-lg mb-2">Scanner le QR Code</h2>
              <p className="text-gray-500 text-sm mb-6 text-center">
                Ouvrez WhatsApp → Appareils liés → Lier un appareil → Scanner
              </p>
              {qrCode && (
                <div className="bg-white p-4 rounded-xl mb-6">
                  <img src={qrCode} alt="QR Code" className="w-56 h-56" />
                </div>
              )}
              <div className="flex items-center gap-2 text-yellow-400 text-sm">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                En attente du scan...
              </div>
            </div>

          ) : status === 'loading' ? (
            /* Loading */
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 flex flex-col items-center">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <span className="text-3xl">📱</span>
              </div>
              <p className="text-gray-400 text-sm">Connexion au service WhatsApp...</p>
            </div>

          ) : status === 'error' ? (
            /* Error */
            <div className="bg-gray-900 border border-red-500/20 rounded-xl p-16 flex flex-col items-center">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">❌</span>
              </div>
              <h2 className="text-white font-semibold mb-2">Service non disponible</h2>
              <p className="text-gray-500 text-sm mb-4">Démarrez le service WhatsApp</p>
              <code className="bg-gray-800 text-emerald-400 px-4 py-2 rounded-lg text-sm">
                node index.js
              </code>
            </div>

          ) : (
            /* Empty */
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 flex flex-col items-center">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">📵</span>
              </div>
              <h2 className="text-white font-semibold text-lg mb-2">Aucune session WhatsApp</h2>
              <p className="text-gray-500 text-sm mb-6">Commencez par ajouter votre premier profil WhatsApp</p>
              <button
                onClick={checkStatus}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-lg text-sm transition"
              >
                + Ajouter votre premier profil
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}