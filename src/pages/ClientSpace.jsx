import { useEffect, useState } from 'react';
import { getHistory, getClients, simulateMessage } from '../services/api';

export default function ClientSpace({ clientId }) {
  const [client, setClient]   = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText]       = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    getClients().then(r => {
      const c = r.data.find(x => x.id === clientId);
      setClient(c);
    });
    fetchMessages();
  }, [clientId]);

  const fetchMessages = () => {
    if (!clientId) return;
    getHistory(clientId).then(r => setMessages(r.data));
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await simulateMessage({ client_id: clientId, message: text });
      setText('');
      setTimeout(() => fetchMessages(), 500);
    } finally {
      setSending(false);
    }
  };

  if (!client) return <div className="flex items-center justify-center h-full text-gray-500">Chargement...</div>;

  const lastMessage = messages[messages.length - 1];
  const sentCount   = messages.filter(m => m.type === 'sent').length;
  const recvCount   = messages.filter(m => m.type === 'received').length;

  return (
    <div className="p-6 max-w-4xl mx-auto">

      {/* Header Client */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl font-bold">
            {client.nom[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{client.nom}</h1>
            <p className="text-gray-500 text-sm">{client.telephone}</p>
            {client.email && <p className="text-gray-500 text-sm">{client.email}</p>}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            <span className="text-emerald-400 text-sm">Actif</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
          <p className="text-3xl font-bold text-white">{messages.length}</p>
          <p className="text-gray-500 text-sm mt-1">Messages total</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-emerald-500/20 p-4 text-center">
          <p className="text-3xl font-bold text-emerald-400">{sentCount}</p>
          <p className="text-gray-500 text-sm mt-1">Réponses auto 🤖</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-blue-500/20 p-4 text-center">
          <p className="text-3xl font-bold text-blue-400">{recvCount}</p>
          <p className="text-gray-500 text-sm mt-1">Envoyés par client</p>
        </div>
      </div>

      {/* Dernier interaction */}
      {lastMessage && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">📅</span>
          <div>
            <p className="text-gray-400 text-xs">Dernier message</p>
            <p className="text-white text-sm font-medium">"{lastMessage.contenu}"</p>
            <p className="text-gray-500 text-xs mt-1">
              {new Date(lastMessage.date).toLocaleString('fr-MA')}
            </p>
          </div>
        </div>
      )}

      {/* Historique */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-400">📜 Historique des messages</h2>
          <span className="text-xs text-gray-600">{messages.length} messages</span>
        </div>

        <div className="h-64 overflow-y-auto px-4 py-3 space-y-2">
          {messages.length === 0 ? (
            <p className="text-center text-gray-600 text-sm mt-8">Aucun message</p>
          ) : (
            messages.map(m => (
              <div key={m.id} className={`flex ${m.type === 'received' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-xs px-3 py-2 rounded-xl text-sm ${
                  m.type === 'received'
                    ? 'bg-gray-800 text-gray-100'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20'
                }`}>
                  <p>{m.contenu}</p>
                  <p className="text-[10px] mt-1 opacity-50">
                    {new Date(m.date).toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' })}
                    {m.type === 'sent' && ' 🤖'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="border-t border-gray-800 px-4 py-3 flex gap-2">
          <input
            className="flex-1 bg-gray-800 border border-gray-700 rounded-full px-4 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
            placeholder="Simuler message client..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            disabled={sending}
          />
          <button
            onClick={handleSend}
            disabled={sending || !text.trim()}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white px-4 py-2 rounded-full text-sm transition"
          >
            🤖 Envoyer
          </button>
        </div>
      </div>
    </div>
  );
}