import { useEffect, useRef, useState } from 'react';
import { getHistory, simulateMessage } from '../services/api';

export default function Messages({ client }) {
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [sending, setSending]   = useState(false);
  const bottomRef               = useRef(null);

  const fetchHistory = () => {
    if (!client) return;
    getHistory(client.id).then(r => setMessages(r.data));
  };

  useEffect(() => { fetchHistory(); }, [client]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await simulateMessage({ client_id: client.id, message: text });
      setText('');
      setTimeout(() => fetchHistory(), 500);
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!client) return (
    <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-3">
      <span className="text-5xl">💬</span>
      <p className="text-sm">Sélectionner un client pour voir la conversation</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Header */}
      <div className="border-b border-gray-800 px-5 py-4 bg-gray-900 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center font-bold text-emerald-400">
          {client.nom[0].toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-white text-sm">{client.nom}</p>
          <p className="text-xs text-gray-500">{client.telephone}</p>
        </div>
        <div className="ml-auto">
          <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block mr-1"></span>
          <span className="text-xs text-gray-500">En ligne</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-gray-600 text-sm mt-8">Aucun message</p>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.type === 'received' ? 'justify-start' : 'justify-end'}`}>
            {m.type === 'received' && (
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold mr-2 flex-shrink-0">
                {client.nom[0].toUpperCase()}
              </div>
            )}
            <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm ${
              m.type === 'received'
                ? 'bg-gray-800 text-gray-100 rounded-bl-sm'
                : 'bg-emerald-500 text-white rounded-br-sm'
            }`}>
              <p>{m.contenu}</p>
              <p className={`text-[10px] mt-1 ${m.type === 'received' ? 'text-gray-500' : 'text-emerald-100'}`}>
                {new Date(m.date).toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {m.type === 'sent' && (
              <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold ml-2 flex-shrink-0">
                🤖
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 px-4 py-3 bg-gray-900 flex gap-3 items-center">
        <input
          className="flex-1 bg-gray-800 border border-gray-700 rounded-full px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
          placeholder="Simuler message client..."
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          disabled={sending}
        />
        <button
          onClick={handleSend}
          disabled={sending || !text.trim()}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white px-4 h-10 rounded-full text-sm font-medium transition flex items-center gap-2"
        >
          🤖 Envoyer
        </button>
      </div>
    </div>
  );
}