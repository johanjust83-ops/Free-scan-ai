import React, { useState } from 'react';
import { Recipe } from '../types';
import { Clock, Flame, ChevronRight, ChefHat } from 'lucide-react';

// Mock Data for Recipes
const MOCK_RECIPES: Recipe[] = [
  { id: '1', title: "Bowl Poulet & Quinoa", time: 20, calories: 450, image: "🍲", tags: ["Sport", "Déjeuner"], ingredients: ["Poulet", "Quinoa", "Avocat"], macros: {p: 35, c: 40, f: 15} },
  { id: '2', title: "Omelette Épinards", time: 10, calories: 320, image: "🍳", tags: ["Rapide", "Petit-déj"], ingredients: ["Oeufs", "Epinards", "Feta"], macros: {p: 25, c: 5, f: 20} },
  { id: '3', title: "Saumon Vapeur & Légumes", time: 25, calories: 400, image: "🐟", tags: ["Santé", "Dîner"], ingredients: ["Saumon", "Brocolis", "Citron"], macros: {p: 30, c: 10, f: 25} },
  { id: '4', title: "Smoothie Protéiné", time: 5, calories: 250, image: "🥤", tags: ["Collation", "Rapide"], ingredients: ["Whey", "Banane", "Lait"], macros: {p: 25, c: 30, f: 2} },
  { id: '5', title: "Pâtes au Pesto Maison", time: 15, calories: 550, image: "🍝", tags: ["Prise de masse"], ingredients: ["Pâtes", "Basilic", "Pignons"], macros: {p: 12, c: 70, f: 25} },
];

const Recipes: React.FC = () => {
  const [filter, setFilter] = useState('Tous');

  const filters = ['Tous', 'Rapide', 'Perte de poids', 'Prise de masse', 'Sport'];

  const filteredRecipes = filter === 'Tous' 
    ? MOCK_RECIPES 
    : MOCK_RECIPES.filter(r => {
        if (filter === 'Perte de poids') return r.calories < 400;
        if (filter === 'Prise de masse') return r.calories > 500;
        return r.tags.includes(filter);
    });

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <ChefHat className="text-brand-500" size={32} />
        <h1 className="text-2xl font-bold dark:text-white">Recettes</h1>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {filters.map(f => (
            <button
                key={f}
                onClick={() => setFilter(f)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    filter === f 
                    ? 'bg-brand-500 text-white' 
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700'
                }`}
            >
                {f}
            </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-4">
        {filteredRecipes.map(recipe => (
            <div key={recipe.id} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex gap-4">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-4xl">
                    {recipe.image}
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{recipe.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1"><Clock size={12} /> {recipe.time} min</span>
                        <span className="flex items-center gap-1"><Flame size={12} className="text-orange-500" /> {recipe.calories} kcal</span>
                    </div>
                    <div className="mt-2 flex gap-1">
                        {recipe.tags.map(t => (
                            <span key={t} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-[10px]">{t}</span>
                        ))}
                    </div>
                </div>
                <div className="flex items-center">
                    <button className="p-2 rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default Recipes;
