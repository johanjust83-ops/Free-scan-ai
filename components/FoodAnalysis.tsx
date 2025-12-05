import React, { useState, useEffect } from 'react';
import { MealLog } from '../types';
import { Check, ArrowLeft, Droplets, Wheat, Beef, Flame, Award, Trash2, Edit2, Save, X } from 'lucide-react';

interface FoodAnalysisProps {
  data: MealLog;
  onClose: () => void;
  onUpdate: (updatedLog: MealLog) => void;
  onDelete: (id: string) => void;
}

const FoodAnalysis: React.FC<FoodAnalysisProps> = ({ data, onClose, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<MealLog>(data);

  // Reset edited data if prop data changes
  useEffect(() => {
    setEditedData(data);
  }, [data]);

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-500 border-green-500';
    if (score >= 5) return 'text-yellow-500 border-yellow-500';
    return 'text-red-500 border-red-500';
  };

  const handleSave = () => {
    onUpdate(editedData);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm("Voulez-vous vraiment supprimer ce repas ?")) {
      onDelete(data.id);
    }
  };

  const handleChange = (field: keyof MealLog, value: string | number) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="h-full bg-gray-50 dark:bg-gray-900 flex flex-col overflow-y-auto pb-10">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center z-10">
         <div className="flex items-center gap-2">
           <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
              <ArrowLeft />
           </button>
           <h2 className="font-bold">{isEditing ? 'Modifier' : 'Analyse'}</h2>
         </div>
         
         <div className="flex gap-2">
            {!isEditing ? (
              <>
                <button onClick={() => setIsEditing(true)} className="p-2 rounded-full text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-900/30">
                  <Edit2 size={20} />
                </button>
                <button onClick={handleDelete} className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30">
                  <Trash2 size={20} />
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setIsEditing(false)} className="p-2 rounded-full text-gray-500 hover:bg-gray-100">
                  <X size={20} />
                </button>
                <button onClick={handleSave} className="p-2 rounded-full text-brand-600 bg-brand-50 hover:bg-brand-100">
                  <Save size={20} />
                </button>
              </>
            )}
         </div>
      </div>

      <div className="p-6">
        {/* Score Card / Name Input */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm mb-6 text-center">
            {isEditing ? (
              <div className="mb-4">
                <label className="text-xs text-gray-500 block mb-1">Nom du produit</label>
                <input 
                  type="text" 
                  value={editedData.productName}
                  onChange={(e) => handleChange('productName', e.target.value)}
                  className="w-full text-center text-xl font-bold border-b-2 border-brand-200 focus:border-brand-500 bg-transparent outline-none pb-1 dark:text-white"
                />
              </div>
            ) : (
              <h1 className="text-2xl font-bold mb-1 dark:text-white">{data.productName}</h1>
            )}
            
            <p className="text-gray-500 text-sm mb-6">Analyse IA complétée</p>
            
            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full border-4 ${getScoreColor(data.score)} mb-4`}>
                <span className={`text-4xl font-black ${getScoreColor(data.score).split(' ')[0]}`}>{data.score}</span>
            </div>
            
            <p className="text-lg font-medium dark:text-gray-200">"{data.reason}"</p>
        </div>

        {/* Advice Card */}
        <div className="bg-brand-500 text-white rounded-2xl p-6 shadow-lg mb-6 relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="flex items-center gap-2 font-bold mb-2">
                    <Award size={20} /> Conseil du Coach
                </h3>
                <p className="font-medium text-brand-50 leading-relaxed">{data.advice}</p>
            </div>
            {/* Decorative background shape */}
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-brand-400 rounded-full opacity-50"></div>
        </div>

        {/* Macros Grid */}
        <h3 className="font-bold mb-4 dark:text-gray-200">Valeurs Nutritionnelles {isEditing && "(Edit)"}</h3>
        <div className="grid grid-cols-2 gap-4">
            <div className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border ${isEditing ? 'border-brand-300 ring-2 ring-brand-100' : 'border-orange-100 dark:border-gray-700'}`}>
                <div className="text-orange-500 mb-2"><Flame size={20} /></div>
                {isEditing ? (
                  <input 
                    type="number" 
                    value={editedData.calories} 
                    onChange={(e) => handleChange('calories', Number(e.target.value))}
                    className="w-full text-2xl font-bold bg-transparent outline-none border-b border-gray-200 dark:text-white"
                  />
                ) : (
                  <div className="text-2xl font-bold dark:text-white">{data.calories}</div>
                )}
                <div className="text-xs text-gray-500">Calories</div>
            </div>
            
            <div className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border ${isEditing ? 'border-brand-300 ring-2 ring-brand-100' : 'border-blue-100 dark:border-gray-700'}`}>
                <div className="text-blue-500 mb-2"><Beef size={20} /></div>
                {isEditing ? (
                  <div className="flex items-baseline gap-1">
                    <input 
                      type="number" 
                      value={editedData.proteins} 
                      onChange={(e) => handleChange('proteins', Number(e.target.value))}
                      className="w-full text-2xl font-bold bg-transparent outline-none border-b border-gray-200 dark:text-white"
                    />
                    <span className="text-sm">g</span>
                  </div>
                ) : (
                  <div className="text-2xl font-bold dark:text-white">{data.proteins}g</div>
                )}
                <div className="text-xs text-gray-500">Protéines</div>
            </div>

            <div className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border ${isEditing ? 'border-brand-300 ring-2 ring-brand-100' : 'border-yellow-100 dark:border-gray-700'}`}>
                <div className="text-yellow-500 mb-2"><Wheat size={20} /></div>
                {isEditing ? (
                  <div className="flex items-baseline gap-1">
                    <input 
                      type="number" 
                      value={editedData.carbs} 
                      onChange={(e) => handleChange('carbs', Number(e.target.value))}
                      className="w-full text-2xl font-bold bg-transparent outline-none border-b border-gray-200 dark:text-white"
                    />
                    <span className="text-sm">g</span>
                  </div>
                ) : (
                  <div className="text-2xl font-bold dark:text-white">{data.carbs}g</div>
                )}
                <div className="text-xs text-gray-500">Glucides</div>
            </div>

            <div className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border ${isEditing ? 'border-brand-300 ring-2 ring-brand-100' : 'border-red-100 dark:border-gray-700'}`}>
                <div className="text-red-500 mb-2"><Droplets size={20} /></div>
                {isEditing ? (
                  <div className="flex items-baseline gap-1">
                    <input 
                      type="number" 
                      value={editedData.fats} 
                      onChange={(e) => handleChange('fats', Number(e.target.value))}
                      className="w-full text-2xl font-bold bg-transparent outline-none border-b border-gray-200 dark:text-white"
                    />
                    <span className="text-sm">g</span>
                  </div>
                ) : (
                  <div className="text-2xl font-bold dark:text-white">{data.fats}g</div>
                )}
                <div className="text-xs text-gray-500">Lipides</div>
            </div>
        </div>
        
        {/* Additional Info */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-gray-500 dark:text-gray-400">
            <div className="bg-gray-100 dark:bg-gray-800 py-2 rounded">
                <span className="block font-bold dark:text-gray-300">{data.sugar ?? '-'}g</span> Sucre
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 py-2 rounded">
                <span className="block font-bold dark:text-gray-300">{data.salt ?? '-'}g</span> Sel
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 py-2 rounded">
                <span className="block font-bold dark:text-gray-300">{data.fiber ?? '-'}g</span> Fibres
            </div>
        </div>

        {!isEditing && (
          <button 
              onClick={onClose} 
              className="mt-8 w-full bg-gray-900 dark:bg-gray-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
          >
              <Check size={20} /> J'ai compris
          </button>
        )}
      </div>
    </div>
  );
};

export default FoodAnalysis;