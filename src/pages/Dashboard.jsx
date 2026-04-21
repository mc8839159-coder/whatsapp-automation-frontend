import { useEffect, useState } from 'react';
import { getStats } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-500">
      Chargement...
    </div>
  );

  const cards = [
    { label: 'Clients total',  value: stats.total_clients,    color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Messages total', value: stats.total_messages,   color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Envoyés',        value: stats.sent,             color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { label: 'Reçus',          value: stats.received,         color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: "Aujourd'hui",    value: stats.messages_today,   color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20' },
    { label: 'Nouveaux (7j)',  value: stats.new_clients_week, color: 'text-cyan-400',    bg: 'bg-cyan-500/10 border-cyan-500/20' },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Tableau de bord</h1>
        <p className="text-gray-500 text-sm mt-1">Vue générale de votre activité</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map(card => (
          <div key={card.label} className={`rounded-xl p-5 border ${card.bg}`}>
            <p className="text-gray-400 text-sm mb-2">{card.label}</p>
            <p className={`text-4xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
        <h2 className="text-sm font-semibold text-gray-400 mb-5">Messages — 7 derniers jours</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={stats.messages_per_day}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} tickFormatter={(d) => d.slice(0, 10)} />
            <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#fff' }}
            />
            <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}