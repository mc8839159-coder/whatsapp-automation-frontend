import { useState, useEffect } from 'react';
import Login from './Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Messages from './pages/Messages';
import Automation from './pages/Automation';
import ClientSpace from './pages/ClientSpace';
import { getClients } from './services/api';
import WhatsAppProfiles from './pages/WhatsAppProfiles';

const NAV = [
  { key: 'dashboard',  icon: '📊', label: 'Dashboard'     },
  { key: 'clients',    icon: '👥', label: 'Customers'      },
  { key: 'messages',   icon: '💬', label: 'Messages'       },
  { key: 'automation', icon: '🤖', label: 'Chatbot Rules'  },
  { key: 'clientspace',icon: '👤', label: 'Espace Client'  },
  { key: 'whatsapp',   icon: '📱', label: 'Profils WhatsApp' },
];

function ClientSidebar({ selectedId, onSelect }) {
  const [clients, setClients] = useState([]);

  useEffect(() => {
    getClients().then(r => setClients(r.data));
  }, []);

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 px-4 py-3 uppercase tracking-wide">
        Conversations
      </p>
      {clients.map(c => (
        <button
          key={c.id}
          onClick={() => onSelect(c)}
          className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-800 border-b border-gray-800 transition ${
            selectedId === c.id ? 'bg-emerald-500/10 border-l-2 border-l-emerald-500' : ''
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
            {c.nom[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{c.nom}</p>
            <p className="text-xs text-gray-500 truncate">{c.telephone}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

function ClientSpaceSelector() {
  const [selectedId, setSelectedId] = useState(null);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    getClients().then(r => setClients(r.data));
  }, []);

  if (selectedId) return <ClientSpace clientId={selectedId} />;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Espace Client</h1>
        <p className="text-gray-500 text-sm mt-1">Sélectionner un client</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {clients.map(c => (
          <button
            key={c.id}
            onClick={() => setSelectedId(c.id)}
            className="bg-gray-900 border border-gray-800 hover:border-emerald-500/50 rounded-xl p-5 text-left transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xl font-bold">
                {c.nom[0].toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-white">{c.nom}</p>
                <p className="text-gray-500 text-sm">{c.telephone}</p>
                <p className="text-emerald-400 text-xs mt-1">{c.messages_count ?? 0} messages</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [auth, setAuth]                     = useState(null);
  const [page, setPage]                     = useState('dashboard');
  const [selectedClient, setSelectedClient] = useState(null);
  const [currentUser, setCurrentUser]       = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    const user  = localStorage.getItem('user');
    if (token && role) {
      setAuth(role);
      if (user) setCurrentUser(JSON.parse(user));
    }
  }, []);

  const handleLogin = (role, user) => {
    setAuth(role);
    setCurrentUser(user);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.clear();
    setAuth(null);
    setCurrentUser(null);
  };

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setPage('messages');
  };

  if (!auth) return <Login onLogin={handleLogin} />;

  return (
    <div className="flex h-screen bg-gray-950 font-sans">
      <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center">
              <span className="text-lg">📱</span>
            </div>
            <div>
              <p className="font-bold text-white text-sm truncate">{currentUser?.name || 'WA Automation'}</p>
              <p className="text-xs text-gray-500 truncate">{currentUser?.sector || 'WhatsApp Business'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(n => (
            <button
              key={n.key}
              onClick={() => setPage(n.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                page === n.key
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-800">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-gray-500 truncate">{currentUser?.email}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              currentUser?.plan === 'pro'
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-gray-700 text-gray-400'
            }`}>
              {currentUser?.plan === 'pro' ? '⭐ Pro' : '🆓 Free'}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition"
          >
            <span>🚪</span>
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden flex flex-col bg-gray-950">
        {page === 'dashboard' && (
          <div className="flex-1 overflow-y-auto">
            <Dashboard />
          </div>
        )}
        {page === 'whatsapp' && (
         <div className="flex-1 overflow-hidden">
          <WhatsAppProfiles />
         </div>
        )}
        {page === 'clients' && (
          <div className="flex-1 overflow-y-auto">
            <Clients onSelectClient={handleSelectClient} />
          </div>
        )}
        {page === 'messages' && (
          <div className="flex-1 overflow-hidden flex h-full">
            <div className="w-64 border-r border-gray-800 bg-gray-900 overflow-y-auto">
              <ClientSidebar
                selectedId={selectedClient?.id}
                onSelect={setSelectedClient}
              />
            </div>
            <div className="flex-1">
              <Messages client={selectedClient} />
            </div>
          </div>
        )}
        {page === 'automation' && (
          <div className="flex-1 overflow-y-auto">
            <Automation />
          </div>
        )}
        {page === 'clientspace' && (
          <div className="flex-1 overflow-y-auto">
            <ClientSpaceSelector />
          </div>
        )}
      </main>
    </div>
  );
}