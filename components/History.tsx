import React from 'react';
import { MealLog } from '../types';
import { Trash2, Clock, Calendar, ChevronRight } from 'lucide-react';

interface HistoryProps {
  logs: MealLog[];
  onClear: () => void;
  onSelect: (log: MealLog) => void;
  onDelete: (id: string) => void;
}

const History: React.FC<HistoryProps> = ({ logs, onClear, onSelect, onDelete }) => {
  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold dark:text-white">Historique</h2>
        {logs.length > 0 && (
            <button 
                onClick={() => {
                    if(confirm("Voulez-vous vraiment tout effacer ?")) onClear();
                }}
                className="text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg text-sm flex items-center gap-1"
            >
                <Trash2 size={16} /> Effacer
            </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          <Calendar size={48} className="mx-auto mb-4 opacity-30" />
          <p>Aucun historique pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div 
              key={log.id} 
              onClick={() => onSelect(log)}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 flex gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors relative group"
            >
              {log.imageUrl && (
                <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  <img src={log.imageUrl} alt={log.productName} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 dark:text-white truncate pr-2">{log.productName}</h3>
                    <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                        log.score >= 7 ? 'bg-green-100 text-green-700' : 
                        log.score >= 4 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                        {log.score}/10
                    </div>
                </div>
                <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(log.timestamp).toLocaleDateString()} à {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
                <div className="mt-2 flex gap-3 text-sm text-gray-600 dark:text-gray-300">
                    <span>🔥 {log.calories} kcal</span>
                    <span>🥩 {log.proteins}g P</span>
                </div>
              </div>

              <div className="flex flex-col justify-between items-end pl-2">
                 {/* Delete Button */}
                 <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if(confirm('Supprimer ce repas ?')) onDelete(log.id);
                    }}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                    title="Supprimer"
                 >
                    <Trash2 size={18} />
                 </button>
                 
                 <ChevronRight size={16} className="text-gray-300" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;