import { useEffect, useRef, useState } from 'react';
import { getHistory, simulateMessage } from '../services/api';

export default function Messages({ client, dark }) {
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [sending, setSending]   = useState(false);
  const bottomRef               = useRef(null);

  const fetchHistory = () => {
    if (!client) return;
    getHistory(client.id).then(r => setMessages(r.data));
  };

  useEffect(() => {
    fetchHistory();
    // Auto-refresh kol 3 secondes — bach Twilio messages itla3o
    const interval = setInterval(fetchHistory, 3000);
    return () => clearInterval(interval);
  }, [client]);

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

  const bg      = dark ? 'bg-gray-950' : 'bg-white';
  const bgHead  = dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const bgInput = dark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200';
  const bgBubbleR = dark ? 'bg-gray-800 text-gray-100' : 'bg-gray-100 text-gray-800';

  if (!client) return (
    <div className={`flex flex-col items-center justify-center h-full gap-3 ${bg}`}>
      <span className="text-5xl">💬</span>
      <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
        Sélectionner un client pour voir la conversation
      </p>
    </div>
  );

  return (
    <div className={`flex flex-col h-full ${bg}`}>

      {/* Header */}
      <div className={`border-b px-5 py-3 flex items-center gap-3 ${bgHead}`}>
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center font-bold text-emerald-400 text-sm">
          {client.nom[0].toUpperCase()}
        </div>
        <div>
          <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-800'}`}>{client.nom}</p>
          <p className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>{client.telephone}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
            Via Twilio WhatsApp
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className={`text-center text-sm mt-8 ${dark ? 'text-gray-600' : 'text-gray-400'}`}>
            Aucun message — le client peut envoyer un message via WhatsApp
          </p>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.type === 'received' ? 'justify-start' : 'justify-end'}`}>
            {m.type === 'received' && (
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold mr-2 flex-shrink-0 mt-1">
                {client.nom[0].toUpperCase()}
              </div>
            )}
            <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
              m.type === 'received'
                ? `${bgBubbleR} rounded-tl-sm`
                : 'bg-emerald-500 text-white rounded-tr-sm'
            }`}>
              <p className="leading-relaxed">{m.contenu}</p>
              <p className={`text-[10px] mt-1 ${m.type === 'received' ? (dark ? 'text-gray-500' : 'text-gray-400') : 'text-emerald-100'}`}>
                {new Date(m.date || m.created_at).toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {m.type === 'sent' && (
              <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs ml-2 flex-shrink-0 mt-1">
                🤖
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={`border-t px-4 py-3 flex gap-3 items-center ${bgInput}`}>
        <div className={`flex-1 flex items-center gap-2 rounded-full px-4 py-2 border ${dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
          <input
            className={`flex-1 bg-transparent text-sm focus:outline-none ${dark ? 'text-white placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'}`}
            placeholder="Simuler un message client..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            disabled={sending}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={sending || !text.trim()}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white w-10 h-10 rounded-full text-lg transition flex items-center justify-center flex-shrink-0"
        >
          {sending ? '⏳' : '➤'}
        </button>
      </div>

    </div>
  );
}