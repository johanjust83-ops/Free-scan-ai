import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { MealLog } from '../types';
import { Flame, Activity, Trophy } from 'lucide-react';

interface DashboardProps {
  logs: MealLog[];
  onScanClick: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ logs, onScanClick }) => {
  
  const today = new Date().setHours(0,0,0,0);

  const stats = useMemo(() => {
    const todayLogs = logs.filter(l => l.timestamp >= today);
    const totalCals = todayLogs.reduce((acc, curr) => acc + curr.calories, 0);
    const avgScore = todayLogs.length > 0 
      ? (todayLogs.reduce((acc, curr) => acc + curr.score, 0) / todayLogs.length).toFixed(1) 
      : '-';
    const totalProtein = todayLogs.reduce((acc, curr) => acc + curr.proteins, 0);

    return { totalCals, avgScore, totalProtein };
  }, [logs, today]);

  const weeklyData = useMemo(() => {
    // Generate last 7 days data for chart
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const startOfDay = d.setHours(0,0,0,0);
      const endOfDay = d.setHours(23,59,59,999);
      
      const dayLogs = logs.filter(l => l.timestamp >= startOfDay && l.timestamp <= endOfDay);
      const cals = dayLogs.reduce((acc, curr) => acc + curr.calories, 0);
      
      data.push({
        name: new Date(startOfDay).toLocaleDateString('fr-FR', { weekday: 'short' }),
        calories: cals
      });
    }
    return data;
  }, [logs]);

  return (
    <div className="p-4 pb-24 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bonjour ! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Prêt pour votre suivi santé ?</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-600 font-bold">
          N
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2 text-orange-500">
            <Flame size={20} />
            <span className="text-xs font-semibold uppercase tracking-wider">Calories</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalCals}</div>
          <div className="text-xs text-gray-400">kcal aujourd'hui</div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2 text-blue-500">
            <Trophy size={20} />
            <span className="text-xs font-semibold uppercase tracking-wider">Score Moyen</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.avgScore}<span className="text-sm text-gray-400 font-normal">/10</span>
          </div>
          <div className="text-xs text-gray-400">Qualité repas</div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 dark:text-gray-200">Cette semaine</h3>
          <Activity size={16} className="text-gray-400" />
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#9ca3af' }} 
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="calories" radius={[4, 4, 4, 4]}>
                {weeklyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.calories > 2500 ? '#ef4444' : '#22c55e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Call to Action if empty */}
      {logs.length === 0 && (
        <div className="bg-brand-50 dark:bg-brand-900/30 p-6 rounded-2xl text-center">
          <h3 className="text-lg font-bold text-brand-700 dark:text-brand-300 mb-2">Commencez maintenant !</h3>
          <p className="text-brand-600/80 dark:text-brand-400 text-sm mb-4">
            Scannez votre premier repas pour voir l'IA en action.
          </p>
          <button 
            onClick={onScanClick}
            className="bg-brand-500 text-white px-6 py-2 rounded-full font-semibold text-sm shadow-md active:scale-95 transition-transform"
          >
            Scanner un repas
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
