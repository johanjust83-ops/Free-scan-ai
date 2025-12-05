import React from 'react';
import { UserProfile } from '../types';
import { Sun, Coffee, Moon, Utensils, Target, Droplets } from 'lucide-react';

interface PlanProps {
  user: UserProfile;
}

const DailyPlan: React.FC<PlanProps> = ({ user }) => {
  if (!user.plan) return (
      <div className="p-8 text-center text-gray-500">
          Pas de plan disponible. Veuillez refaire le quiz.
      </div>
  );

  const { plan } = user;

  return (
    <div className="p-4 pb-24 space-y-6">
       {/* Header */}
       <div className="bg-brand-500 text-white rounded-3xl p-6 shadow-lg shadow-brand-500/20">
          <div className="flex justify-between items-start mb-4">
              <div>
                  <h2 className="text-2xl font-bold">Votre Programme</h2>
                  <p className="opacity-90 text-sm">Basé sur votre objectif : {user.goal.replace('_', ' ')}</p>
              </div>
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                  <Target size={24} />
              </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-xl font-bold">{plan.dailyCalories}</div>
                  <div className="text-xs opacity-75">Kcal/jour</div>
              </div>
              <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-xl font-bold">{plan.waterTarget}L</div>
                  <div className="text-xs opacity-75">Eau</div>
              </div>
              <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-xl font-bold">{plan.macroSplit.protein}%</div>
                  <div className="text-xs opacity-75">Protéines</div>
              </div>
          </div>
       </div>

       {/* Meals Timeline */}
       <div className="space-y-4">
          <h3 className="font-bold text-lg dark:text-white px-2">Repas suggérés aujourd'hui</h3>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 flex gap-4">
              <div className="mt-1 bg-orange-100 text-orange-600 p-2 rounded-lg h-fit"><Coffee size={20} /></div>
              <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Petit-déjeuner</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{plan.dailyMeals.breakfast}</p>
              </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 flex gap-4">
              <div className="mt-1 bg-yellow-100 text-yellow-600 p-2 rounded-lg h-fit"><Sun size={20} /></div>
              <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Déjeuner</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{plan.dailyMeals.lunch}</p>
              </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 flex gap-4">
              <div className="mt-1 bg-blue-100 text-blue-600 p-2 rounded-lg h-fit"><Moon size={20} /></div>
              <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Dîner</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{plan.dailyMeals.dinner}</p>
              </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 flex gap-4">
              <div className="mt-1 bg-purple-100 text-purple-600 p-2 rounded-lg h-fit"><Utensils size={20} /></div>
              <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Collation</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{plan.dailyMeals.snack}</p>
              </div>
          </div>
       </div>

       {/* Notifications Info */}
       <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl text-xs text-gray-500 dark:text-gray-400 text-center">
           🔔 Notifications activées : Rappel d'eau toutes les 2h
       </div>
    </div>
  );
};

export default DailyPlan;
