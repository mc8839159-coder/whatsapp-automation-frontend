import { useEffect, useState, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';

export default function WhatsAppWeb() {
 const user = JSON.parse(localStorage.getItem('user') || '{}');
  const entrepriseId = user.id || null;
  const BAILEYS_URL = 'http://127.0.0.1:3002';

  const [sessionStatus, setSessionStatus] = useState('loading');
  const [qrCode, setQrCode]               = useState(null);
  const [info, setInfo]                   = useState(null);
  const [chats, setChats]                 = useState([]);
  const [selectedChat, setSelected]       = useState(null);
  const [messages, setMessages]           = useState([]);
  const [text, setText]                   = useState('');
  const [search, setSearch]               = useState('');
  const [filter, setFilter]               = useState('all');
  const [sending, setSending]             = useState(false);
  const [showEmoji, setShowEmoji]         = useState(false);
  const [showMenu, setShowMenu]           = useState(false);
  const [showAttach, setShowAttach]       = useState(false);
  const [showChatMenu, setShowChatMenu]   = useState(false);
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [chatSearch, setChatSearch]       = useState('');
  const [uploading, setUploading]         = useState(false);
  const bottomRef                         = useRef(null);
  const fileInputRef                      = useRef(null);
  const imageInputRef                     = useRef(null);

  // ===== Theme tokens (dark + gold) =====
  const PANEL_BG = 'var(--bg-elevated)';        // sidebar/topbar
  const PANEL_BG_2 = 'var(--bg-card)';          // search bar bg
  const CHAT_BG = '#0a0f1c';                    // chat conversation bg
  const HOVER_BG = 'rgba(245,180,65,.06)';
  const SELECTED_BG = 'rgba(245,180,65,.10)';
  const BORDER = 'var(--border-strong)';

  const formatPhone = (phone) => {
    if (!phone) return '';
    const clean = String(phone).replace(/@.*$/, '').replace(/\D/g, '');
    if (!clean) return '';
    if (clean.length === 12 && clean.startsWith('212')) {
      return `+212 ${clean.slice(3,4)} ${clean.slice(4,6)} ${clean.slice(6,8)} ${clean.slice(8,10)} ${clean.slice(10,12)}`;
    }
    if (clean.length === 10) return `+${clean.slice(0,2)} ${clean.slice(2,5)} ${clean.slice(5,8)} ${clean.slice(8)}`;
    if (clean.length >= 11) {
      const groups = clean.match(/.{1,3}/g) || [];
      return `+${groups.join(' ')}`;
    }
    return `+${clean}`;
  };

  const checkStatus = async () => {
    try {
      const res = await fetch(`${BAILEYS_URL}/session/qr/${entrepriseId}`);
      const data = await res.json();
      setSessionStatus(data.status || 'not_started');
      if (data.qr) setQrCode(data.qr);
      if (data.info) setInfo(data.info);
    } catch (e) { setSessionStatus('error'); }
  };

  const startSession = async () => {
    setSessionStatus('connecting');
    try {
      await fetch(`${BAILEYS_URL}/session/logout/${entrepriseId}`, { method: 'POST' });
      await new Promise(r => setTimeout(r, 1000));
      await fetch(`${BAILEYS_URL}/session/start/${entrepriseId}`, { method: 'POST' });
      setTimeout(checkStatus, 3000);
    } catch (e) { setSessionStatus('error'); }
  };

  const fetchChats = async () => {
    try {
      const res = await fetch(`${BAILEYS_URL}/chats-list/${entrepriseId}`);
      setChats(await res.json());
    } catch (e) {}
  };

  const fetchMessages = async (jid) => {
    try {
      const res = await fetch(`${BAILEYS_URL}/chat-messages/${entrepriseId}/${encodeURIComponent(jid)}`);
      setMessages(await res.json());
    } catch (e) {}
  };

  const markAsRead = async (jid) => {
    try {
      await fetch(`${BAILEYS_URL}/mark-read/${entrepriseId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jid }),
      });
    } catch (e) {}
  };

  useEffect(() => {
    checkStatus();
    const i = setInterval(checkStatus, 3000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (sessionStatus === 'connected') {
      fetchChats();
      const i = setInterval(fetchChats, 3000);
      return () => clearInterval(i);
    }
  }, [sessionStatus]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.jid);
      markAsRead(selectedChat.jid);
      setShowChatSearch(false);
      setChatSearch('');
      const i = setInterval(() => fetchMessages(selectedChat.jid), 2000);
      return () => clearInterval(i);
    }
  }, [selectedChat]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !selectedChat || sending) return;
    setSending(true);
    setShowEmoji(false);
    try {
      await fetch(`${BAILEYS_URL}/send/${entrepriseId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jid: selectedChat.jid, phone: selectedChat.phone, message: text }),
      });
      setText('');
      setTimeout(() => fetchMessages(selectedChat.jid), 500);
    } finally { setSending(false); }
  };

  const sendFile = async (file, type) => {
    if (!file || !selectedChat) return;
    setUploading(true);
    setShowAttach(false);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result;
        await fetch(`${BAILEYS_URL}/send-file/${entrepriseId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jid: selectedChat.jid,
            fileData: base64,
            fileName: file.name,
            mimeType: file.type,
            caption: '',
          }),
        });
        setTimeout(() => fetchMessages(selectedChat.jid), 500);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setUploading(false);
      alert('Erreur upload');
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const onEmojiClick = (emojiData) => setText(prev => prev + emojiData.emoji);

  const filteredChats = chats.filter(c => {
    if (search) {
      const s = search.toLowerCase();
      if (!c.name?.toLowerCase().includes(s) && !c.phone?.includes(s)) return false;
    }
    if (filter === 'unread' && !c.unread) return false;
    if (filter === 'groups' && !c.isGroup) return false;
    return true;
  });

  const filteredMessages = chatSearch
    ? messages.filter(m => m.text?.toLowerCase().includes(chatSearch.toLowerCase()))
    : messages;

  const totalUnread = chats.reduce((sum, c) => sum + (c.unread || 0), 0);
  const groupsCount = chats.filter(c => c.isGroup).length;

  const formatTime = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDateString())
      return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const diff = now - d;
    if (diff < 7 * 86400000) return d.toLocaleDateString('fr-FR', { weekday: 'short' });
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  };

  const Avatar = ({ chat, size = 'md' }) => {
    const sizeClass = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12';
    if (chat?.profilePic) {
      return <img src={chat.profilePic} alt={chat.name} className={`${sizeClass} rounded-full object-cover flex-shrink-0`}
                  style={{ background: 'var(--bg-input)' }}
                  onError={(e) => { e.target.style.display = 'none'; }} />;
    }
    return (
      <div className={`${sizeClass} rounded-full flex items-center justify-center font-bold flex-shrink-0`}
           style={{
             background: chat?.isGroup ? 'linear-gradient(135deg, #3b82f6, #1e40af)' : 'var(--grad-gold)',
             color: chat?.isGroup ? 'white' : '#1a1208',
           }}>
        {chat?.isGroup ? '👥' : (chat?.name?.[0]?.toUpperCase() || '?')}
      </div>
    );
  };

  const MessageStatus = ({ status }) => {
    if (!status) return null;
    if (status >= 4) return <span style={{ color: 'var(--gold-400)' }} className="text-xs">✓✓</span>;
    if (status >= 2) return <span style={{ color: 'var(--fg-4)' }} className="text-xs">✓✓</span>;
    return <span style={{ color: 'var(--fg-4)' }} className="text-xs">✓</span>;
  };

  const MessageBubble = ({ m }) => {
    const mediaUrl = m.mediaUrl ? `${BAILEYS_URL}${m.mediaUrl}` : null;

    const bubbleStyle = m.fromMe ? {
      background: 'linear-gradient(135deg, rgba(245,180,65,.18), rgba(245,180,65,.10))',
      border: '1px solid rgba(245,180,65,.30)',
      color: 'var(--fg-1)',
    } : {
      background: 'var(--bg-card)',
      border: '1px solid var(--border-strong)',
      color: 'var(--fg-1)',
    };

    const bubbleClass = `max-w-md rounded-lg text-sm overflow-hidden ${
      m.fromMe ? 'rounded-tr-none' : 'rounded-tl-none'
    }`;

    const timeBlock = (
      <p className="text-[10px] text-right flex items-center justify-end gap-1 px-3 py-1"
         style={{ color: 'var(--fg-4)' }}>
        {formatTime(m.timestamp)}
        {m.fromMe && <MessageStatus status={m.status} />}
      </p>
    );

    if (m.type === 'image' && mediaUrl) {
      return (
        <div className={bubbleClass} style={bubbleStyle}>
          <img src={mediaUrl} alt="Photo" className="w-full max-w-sm max-h-80 object-cover cursor-pointer"
               onClick={() => window.open(mediaUrl, '_blank')} />
          {m.text && m.text !== '📷 Photo' && (
            <p className="whitespace-pre-wrap break-words leading-relaxed px-3 py-1.5">{m.text}</p>
          )}
          {timeBlock}
        </div>
      );
    }

    if (m.type === 'video' && mediaUrl) {
      return (
        <div className={bubbleClass} style={bubbleStyle}>
          <video src={mediaUrl} controls className="w-full max-w-sm max-h-80" />
          {m.text && m.text !== '🎥 Vidéo' && (
            <p className="whitespace-pre-wrap break-words leading-relaxed px-3 py-1.5">{m.text}</p>
          )}
          {timeBlock}
        </div>
      );
    }

    if (m.type === 'audio' && mediaUrl) {
      return (
        <div className={`${bubbleClass} px-3 py-2`} style={bubbleStyle}>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎤</span>
            <audio controls className="h-10" preload="metadata">
              <source src={mediaUrl} type="audio/ogg; codecs=opus" />
              <source src={mediaUrl} type="audio/ogg" />
              <source src={mediaUrl} type="audio/mpeg" />
              <source src={mediaUrl} type="audio/mp4" />
              <source src={mediaUrl} type="audio/webm" />
            </audio>
          </div>
          {m.duration && <p className="text-[10px] px-1" style={{ color: 'var(--fg-4)' }}>Durée: {m.duration}s</p>}
          {timeBlock}
        </div>
      );
    }

    if (m.type === 'sticker' && mediaUrl) {
      return (
        <div className="flex flex-col">
          <img src={mediaUrl} alt="Sticker" className="w-32 h-32" />
          <p className="text-[10px] mt-1" style={{ color: 'var(--fg-4)' }}>{formatTime(m.timestamp)}</p>
        </div>
      );
    }

    if (m.type === 'document') {
      return (
        <div className={`${bubbleClass} px-3 py-2`} style={bubbleStyle}>
          <div className="flex items-center gap-2 rounded-lg p-2"
               style={{ background: 'var(--bg-input)' }}>
            <span className="text-2xl">📄</span>
            <span className="text-sm" style={{ color: 'var(--fg-1)' }}>{m.fileName || m.text}</span>
          </div>
          {timeBlock}
        </div>
      );
    }

    return (
      <div className={`${bubbleClass} px-3 py-1.5`} style={bubbleStyle}>
        <p className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
        <p className="text-[10px] mt-0.5 text-right flex items-center justify-end gap-1"
           style={{ color: 'var(--fg-4)' }}>
          {formatTime(m.timestamp)}
          {m.fromMe && <MessageStatus status={m.status} />}
        </p>
      </div>
    );
  };

  // ============================================
  // NOT CONNECTED STATE
  // ============================================
  if (sessionStatus !== 'connected') {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8" style={{ background: 'var(--bg-base)' }}>
        <div className="rounded-2xl overflow-hidden max-w-2xl w-full border"
             style={{
               background: 'var(--bg-card)',
               borderColor: 'rgba(245,180,65,.30)',
               boxShadow: 'var(--glow-gold-soft)',
             }}>
          <div className="px-8 py-6 flex items-center gap-4"
               style={{ background: 'var(--grad-gold)' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl"
                 style={{ background: 'rgba(0,0,0,0.15)' }}>
              💬
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#1a1208' }}>WhatsApp Web</h1>
              <p className="text-sm" style={{ color: '#3a2810' }}>Connectez votre WhatsApp</p>
            </div>
          </div>
          <div className="p-8">
            {sessionStatus === 'qr' && qrCode ? (
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-xl mb-6"
                     style={{
                       border: '4px solid var(--gold-400)',
                       boxShadow: 'var(--glow-gold)',
                     }}>
                  <img src={qrCode} alt="QR" className="w-72 h-72" />
                </div>
                <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--fg-1)' }}>📱 Étapes:</h3>
                <div className="w-full max-w-md space-y-3 mb-6">
                  {['Ouvrez WhatsApp sur votre téléphone', 'Paramètres → Appareils liés', 'Lier un appareil', 'Scannez ce QR code'].map((s, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                           style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                        {i + 1}
                      </div>
                      <p style={{ color: 'var(--fg-2)' }}>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : sessionStatus === 'connecting' ? (
              <div className="flex flex-col items-center py-12">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 animate-pulse"
                     style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
                  <span className="text-4xl">⏳</span>
                </div>
                <p className="font-medium" style={{ color: 'var(--fg-2)' }}>Génération du QR Code...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center py-12">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                     style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
                  <span className="text-4xl">📱</span>
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--fg-1)' }}>Connectez votre WhatsApp</h2>
                <button onClick={startSession}
                        className="px-8 py-3 rounded-xl font-bold transition mt-4 text-sm"
                        style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold)' }}>
                  📱 Générer QR Code
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // CONNECTED — MAIN UI
  // ============================================
  return (
    <div className="flex h-full relative" style={{ background: 'var(--bg-base)', fontFamily: 'var(--font-sans)' }}>

      <input ref={imageInputRef} type="file" accept="image/*,video/*" hidden onChange={e => sendFile(e.target.files?.[0], 'image')} />
      <input ref={fileInputRef} type="file" hidden onChange={e => sendFile(e.target.files?.[0], 'document')} />

      {/* ========== LEFT SIDEBAR (chats) ========== */}
      <div className="w-[420px] flex flex-col border-r"
           style={{ background: PANEL_BG, borderColor: BORDER }}>

        {/* Profile header */}
        <div className="px-4 py-3 flex items-center justify-between border-b"
             style={{ background: PANEL_BG_2, borderColor: BORDER }}>
          <div className="flex items-center gap-3">
            <Avatar chat={{ name: info?.name || 'Me', profilePic: info?.profilePic }} size="sm" />
            <div>
              <h1 className="text-base font-bold" style={{ color: 'var(--fg-1)' }}>{info?.name || 'WhatsApp'}</h1>
              <p className="text-xs font-mono" style={{ color: 'var(--gold-300)' }}>{formatPhone(info?.phone)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 relative">
            <IconBtn onClick={fetchChats} title="Actualiser">🔄</IconBtn>
            <IconBtn onClick={() => alert('Bientôt')} title="Nouveau">✏️</IconBtn>
            <IconBtn onClick={() => setShowMenu(!showMenu)} title="Menu">⋮</IconBtn>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 top-full mt-1 rounded-xl py-2 z-20 w-56 border"
                     style={{ background: 'var(--bg-card)', borderColor: BORDER, boxShadow: 'var(--shadow-lg)' }}>
                  <MenuItem onClick={() => { alert('Bientôt'); setShowMenu(false); }}>Nouveau groupe</MenuItem>
                  <MenuItem onClick={() => { alert(`${info?.name}\n${formatPhone(info?.phone)}`); setShowMenu(false); }}>Mon profil</MenuItem>
                  <MenuItem onClick={() => { alert('Bientôt'); setShowMenu(false); }}>Paramètres</MenuItem>
                  <hr style={{ borderColor: BORDER }} className="my-1" />
                  <MenuItem onClick={() => { if (confirm('Déconnecter WhatsApp?')) startSession(); setShowMenu(false); }} danger>
                    Se déconnecter
                  </MenuItem>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2">
          <div className="rounded-lg px-3 py-2 flex items-center gap-3 border"
               style={{ background: 'var(--bg-input)', borderColor: BORDER }}>
            <span style={{ color: 'var(--fg-4)' }}>🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une discussion"
              className="flex-1 bg-transparent text-sm focus:outline-none"
              style={{ color: 'var(--fg-1)' }}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="px-3 py-2 flex gap-2 overflow-x-auto border-b" style={{ borderColor: BORDER }}>
          {[
            { id: 'all', label: 'Toutes', count: null },
            { id: 'unread', label: 'Non lues', count: totalUnread || null },
            { id: 'favoris', label: 'Favoris', count: null },
            { id: 'groups', label: 'Groupes', count: groupsCount || null },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className="px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition"
              style={
                filter === f.id
                  ? { background: 'var(--grad-gold)', color: '#1a1208' }
                  : { background: 'var(--bg-input)', color: 'var(--fg-3)' }
              }>
              {f.label}{f.count != null && <span className="ml-1 opacity-70">{f.count}</span>}
            </button>
          ))}
        </div>

        {/* Chats list */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: 'var(--fg-4)' }}>
              <p className="text-3xl mb-2">📭</p>
              <p>{search ? 'Aucun résultat' : 'Synchronisation...'}</p>
            </div>
          ) : (
            filteredChats.map(chat => {
              const isSelected = selectedChat?.id === chat.id;
              return (
                <button key={chat.id} onClick={() => setSelected(chat)}
                  className="w-full flex items-center gap-3 px-3 py-3 border-b transition text-left"
                  style={{
                    borderColor: BORDER,
                    background: isSelected ? SELECTED_BG : 'transparent',
                  }}
                  onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = HOVER_BG; }}
                  onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}>
                  <Avatar chat={chat} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold truncate text-[15px]" style={{ color: 'var(--fg-1)' }}>
                        {chat.name}
                      </p>
                      <span className="text-xs flex-shrink-0 ml-2"
                            style={{ color: chat.unread > 0 ? 'var(--gold-300)' : 'var(--fg-4)', fontWeight: chat.unread > 0 ? 700 : 400 }}>
                        {formatTime(chat.lastTime)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm truncate flex items-center gap-1" style={{ color: 'var(--fg-3)' }}>
                        {chat.fromMe && <span className="text-xs" style={{ color: 'var(--fg-4)' }}>✓✓</span>}
                        {chat.lastMessage || (chat.isGroup ? 'Groupe' : '')}
                      </p>
                      {chat.unread > 0 && (
                        <span className="text-[11px] min-w-[20px] h-5 rounded-full flex items-center justify-center px-1.5 ml-2 flex-shrink-0 font-bold"
                              style={{ background: 'var(--grad-gold)', color: '#1a1208' }}>
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ========== RIGHT CHAT AREA ========== */}
      {!selectedChat ? (
        <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden"
             style={{
               background: CHAT_BG,
               borderLeft: '4px solid var(--gold-400)',
             }}>
          <div className="absolute inset-0 pointer-events-none"
               style={{ background: 'radial-gradient(600px 300px at 50% 50%, rgba(245,180,65,.06), transparent 70%)' }}></div>
          <div className="text-center max-w-md p-8 relative">
            <div className="w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 text-6xl"
                 style={{ background: 'var(--grad-gold)', boxShadow: 'var(--glow-gold)' }}>
              💬
            </div>
            <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--fg-1)' }}>WhatsApp Web</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--fg-3)' }}>
              {info?.name && (
                <>
                  <strong style={{ color: 'var(--gold-300)' }}>{info.name}</strong>
                  <br />
                  <span className="font-mono text-xs">{formatPhone(info.phone)}</span>
                  <br /><br />
                </>
              )}
              Sélectionnez une conversation pour commencer.<br /><br />
              <span className="text-xs" style={{ color: 'var(--fg-4)' }}>🤖 L'IA répond automatiquement</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col relative" style={{ background: CHAT_BG }}>

          {/* Chat header */}
          <div className="border-b px-4 py-2.5 flex items-center gap-3"
               style={{ background: PANEL_BG_2, borderColor: BORDER }}>
            <Avatar chat={selectedChat} size="sm" />
            <div className="flex-1">
              <p className="font-bold text-[15px]" style={{ color: 'var(--fg-1)' }}>{selectedChat.name}</p>
              <p className="text-xs font-mono" style={{ color: 'var(--gold-300)' }}>
                {selectedChat.isGroup ? 'Groupe' : formatPhone(selectedChat.phone)}
              </p>
            </div>
            <div className="flex items-center gap-1 mr-2 relative">
              <IconBtn onClick={() => alert('Bientôt')} title="Vidéo">📹</IconBtn>
              <IconBtn onClick={() => alert('Bientôt')} title="Appel">📞</IconBtn>
              <IconBtn onClick={() => setShowChatSearch(!showChatSearch)} title="Rechercher">🔍</IconBtn>
              <IconBtn onClick={() => setShowChatMenu(!showChatMenu)} title="Menu">⋮</IconBtn>
              {showChatMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowChatMenu(false)}></div>
                  <div className="absolute right-0 top-full mt-1 rounded-xl py-2 z-20 w-56 border"
                       style={{ background: 'var(--bg-card)', borderColor: BORDER, boxShadow: 'var(--shadow-lg)' }}>
                    <MenuItem onClick={() => { alert(`Nom: ${selectedChat.name}\nNuméro: ${formatPhone(selectedChat.phone)}`); setShowChatMenu(false); }}>
                      Infos du contact
                    </MenuItem>
                    <MenuItem onClick={() => { setShowChatSearch(true); setShowChatMenu(false); }}>Rechercher</MenuItem>
                    <MenuItem onClick={() => { alert('Bientôt'); setShowChatMenu(false); }}>Désactiver notifications</MenuItem>
                    <hr style={{ borderColor: BORDER }} className="my-1" />
                    <MenuItem onClick={() => { if (confirm('Vider la conversation?')) alert('Bientôt'); setShowChatMenu(false); }} danger>
                      Vider la conversation
                    </MenuItem>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs px-3 py-1 rounded-full"
                 style={{
                   background: 'rgba(34,197,94,.12)',
                   color: '#22c55e',
                   border: '1px solid rgba(34,197,94,.30)',
                 }}>
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#22c55e', boxShadow: '0 0 8px #22c55e' }}></div>
              <span className="font-bold">AI Active</span>
            </div>
          </div>

          {showChatSearch && (
            <div className="border-b px-4 py-2 flex items-center gap-2"
                 style={{ background: PANEL_BG_2, borderColor: BORDER }}>
              <span style={{ color: 'var(--fg-4)' }}>🔍</span>
              <input value={chatSearch} onChange={e => setChatSearch(e.target.value)}
                     placeholder="Rechercher dans la conversation..." autoFocus
                     className="flex-1 text-sm focus:outline-none bg-transparent"
                     style={{ color: 'var(--fg-1)' }} />
              <button onClick={() => { setShowChatSearch(false); setChatSearch(''); }}
                      style={{ color: 'var(--fg-4)' }}>✕</button>
            </div>
          )}

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-2 relative">
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                 style={{
                   backgroundImage: 'radial-gradient(circle at 1px 1px, var(--gold-400) 1px, transparent 0)',
                   backgroundSize: '24px 24px',
                 }}></div>
            <div className="relative">
              {filteredMessages.length === 0 ? (
                <p className="text-center text-sm mt-8" style={{ color: 'var(--fg-4)' }}>
                  {chatSearch ? 'Aucun résultat' : 'Aucun message'}
                </p>
              ) : (
                filteredMessages.map((m, i) => (
                  <div key={m.id || i} className={`flex mb-2 ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                    <MessageBubble m={m} />
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {showEmoji && (
            <div className="absolute bottom-20 left-4 z-30">
              <EmojiPicker theme="dark" onEmojiClick={onEmojiClick} width={350} height={400} />
            </div>
          )}

          {showAttach && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowAttach(false)}></div>
              <div className="absolute bottom-20 left-16 z-20 rounded-2xl p-2 flex flex-col gap-1 border"
                   style={{ background: 'var(--bg-card)', borderColor: BORDER, boxShadow: 'var(--shadow-lg)' }}>
                <AttachOption icon="📷" color="#a855f7" label="Photos & Vidéos" onClick={() => { imageInputRef.current?.click(); setShowAttach(false); }} />
                <AttachOption icon="📄" color="#3b82f6" label="Document" onClick={() => { fileInputRef.current?.click(); setShowAttach(false); }} />
                <AttachOption icon="🎵" color="#f59e0b" label="Audio" onClick={() => { alert('Bientôt'); setShowAttach(false); }} />
                <AttachOption icon="👤" color="#06b6d4" label="Contact" onClick={() => { alert('Bientôt'); setShowAttach(false); }} />
              </div>
            </>
          )}

          {/* Input area */}
          <div className="px-4 py-3 flex items-center gap-3 border-t"
               style={{ background: PANEL_BG_2, borderColor: BORDER }}>
            <IconBtn onClick={() => { setShowEmoji(!showEmoji); setShowAttach(false); }} title="Emoji">😀</IconBtn>
            <IconBtn onClick={() => { setShowAttach(!showAttach); setShowEmoji(false); }} title="Joindre">📎</IconBtn>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKey}
              disabled={sending || uploading}
              placeholder={uploading ? 'Envoi du fichier...' : 'Tapez un message'}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none border"
              style={{ background: 'var(--bg-input)', borderColor: BORDER, color: 'var(--fg-1)' }}
            />
            {text.trim() ? (
              <button onClick={sendMessage} disabled={sending}
                className="w-10 h-10 rounded-full transition flex items-center justify-center flex-shrink-0 disabled:opacity-40"
                style={{ background: 'var(--grad-gold)', color: '#1a1208', boxShadow: 'var(--glow-gold-soft)' }}>
                {sending ? '⏳' : '➤'}
              </button>
            ) : (
              <IconBtn onClick={() => alert('Bientôt')} title="Audio">🎤</IconBtn>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function IconBtn({ onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-2 rounded-full transition text-xl"
      style={{ color: 'var(--fg-3)' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(245,180,65,.10)'; e.currentTarget.style.color = 'var(--gold-300)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--fg-3)'; }}
    >
      {children}
    </button>
  );
}

function MenuItem({ onClick, children, danger }) {
  return (
    <button onClick={onClick}
            className="w-full px-4 py-2 text-sm text-left transition"
            style={{ color: danger ? '#ef4444' : 'var(--fg-2)' }}
            onMouseEnter={(e) => e.currentTarget.style.background = danger ? 'rgba(239,68,68,.10)' : 'rgba(245,180,65,.06)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
      {children}
    </button>
  );
}

function AttachOption({ icon, color, label, onClick }) {
  return (
    <button onClick={onClick}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition text-left"
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(245,180,65,.06)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white"
           style={{ background: color }}>
        {icon}
      </div>
      <span className="text-sm" style={{ color: 'var(--fg-2)' }}>{label}</span>
    </button>
  );
}