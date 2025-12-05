import React, { useState } from 'react';
import { UserProfile } from '../types';
import { ChevronRight, Check } from 'lucide-react';
import { generateUserPlan } from '../services/geminiService';
import { updateUserProfile } from '../services/authService';

interface QuizProps {
  user: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
}

const OnboardingQuiz: React.FC<QuizProps> = ({ user, onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UserProfile>(user);
  const [isGenerating, setIsGenerating] = useState(false);

  const totalSteps = 6;

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      finishQuiz();
    }
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: 'issues' | 'dietaryRestrictions', value: string) => {
    setFormData(prev => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(i => i !== value) };
      }
      return { ...prev, [field]: [...current, value] };
    });
  };

  const finishQuiz = async () => {
    setIsGenerating(true);
    try {
      // 1. Générer le plan IA
      const plan = await generateUserPlan(formData);
      
      // 2. Sauvegarder tout
      const finalProfile = { ...formData, plan };
      updateUserProfile(finalProfile);
      
      onComplete(finalProfile);
    } catch (e) {
      alert("Erreur de connexion IA. Réessayez.");
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-brand-500 text-white p-8 text-center">
        <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold mb-2">Analyse de votre profil...</h2>
        <p className="opacity-90">L'IA calcule vos besoins caloriques et prépare votre programme 100% personnalisé.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Progress Bar */}
      <div className="h-2 bg-gray-200 w-full">
        <div 
          className="h-full bg-brand-500 transition-all duration-500"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-6 pb-24">
        <div className="max-w-md mx-auto">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Parlons de vous</h2>
              
              <label className="block mb-4">
                <span className="text-gray-700 dark:text-gray-300 font-medium">Genre</span>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {['homme', 'femme', 'autre'].map((g) => (
                    <button
                      key={g}
                      onClick={() => updateField('gender', g)}
                      className={`p-3 rounded-xl border ${formData.gender === g ? 'bg-brand-500 text-white border-brand-500' : 'bg-white dark:bg-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700'}`}
                    >
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </button>
                  ))}
                </div>
              </label>

              <label className="block mb-4">
                <span className="text-gray-700 dark:text-gray-300 font-medium">Âge</span>
                <input
                  type="number"
                  value={formData.age || ''}
                  onChange={(e) => updateField('age', Number(e.target.value))}
                  className="w-full mt-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white outline-none focus:border-brand-500"
                  placeholder="Ex: 25"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">Taille (cm)</span>
                  <input
                    type="number"
                    value={formData.height || ''}
                    onChange={(e) => updateField('height', Number(e.target.value))}
                    className="w-full mt-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white outline-none focus:border-brand-500"
                    placeholder="175"
                  />
                </label>
                <label className="block">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">Poids (kg)</span>
                  <input
                    type="number"
                    value={formData.weight || ''}
                    onChange={(e) => updateField('weight', Number(e.target.value))}
                    className="w-full mt-2 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white outline-none focus:border-brand-500"
                    placeholder="70"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Votre Objectif</h2>
              <div className="space-y-3">
                {[
                  { id: 'perte_poids', label: 'Perdre du poids', icon: '📉' },
                  { id: 'prise_masse', label: 'Prendre de la masse', icon: '💪' },
                  { id: 'maintien', label: 'Se maintenir en forme', icon: '⚖️' },
                  { id: 'sante', label: 'Manger plus sainement', icon: '🥗' },
                  { id: 'performance', label: 'Performance sportive', icon: '⚡' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateField('goal', opt.id)}
                    className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${
                      formData.goal === opt.id 
                      ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white'
                    }`}
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <span className="font-medium">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Niveau d'activité</h2>
              <div className="space-y-3">
                {[
                  { id: 'aucun', label: 'Sédentaire', desc: 'Peu ou pas de sport' },
                  { id: 'faible', label: 'Léger', desc: '1-2 fois par semaine' },
                  { id: 'modere', label: 'Modéré', desc: '3-4 fois par semaine' },
                  { id: 'intense', label: 'Intense', desc: '5+ fois par semaine' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateField('activityLevel', opt.id)}
                    className={`w-full p-4 rounded-xl border text-left transition-all ${
                      formData.activityLevel === opt.id 
                      ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white'
                    }`}
                  >
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-sm text-gray-500">{opt.desc}</div>
                  </button>
                ))}
              </div>
              <div className="mt-6">
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sport pratiqué (Optionnel)</label>
                 <input
                    type="text"
                    value={formData.sportType || ''}
                    onChange={(e) => updateField('sportType', e.target.value)}
                    placeholder="Ex: Football, Crossfit..."
                    className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white outline-none focus:border-brand-500"
                  />
              </div>
            </div>
          )}

          {step === 4 && (
             <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Restrictions Alimentaires</h2>
              <div className="grid grid-cols-2 gap-3">
                {['Végétarien', 'Végétalien', 'Halal', 'Casher', 'Sans gluten', 'Sans lactose', 'Sans arachides', 'Sans fruits de mer'].map((item) => (
                  <button
                    key={item}
                    onClick={() => toggleArrayField('dietaryRestrictions', item)}
                    className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                      formData.dietaryRestrictions.includes(item)
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {item}
                  </button>
                ))}
                <button
                    onClick={() => setFormData(p => ({...p, dietaryRestrictions: []}))}
                    className={`col-span-2 p-3 rounded-xl border border-dashed text-sm font-medium ${formData.dietaryRestrictions.length === 0 ? 'bg-gray-100 dark:bg-gray-700 border-gray-400' : 'border-gray-300 text-gray-400'}`}
                >
                    Aucune restriction
                </button>
              </div>
            </div>
          )}
          
          {step === 5 && (
             <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Santé & Bien-être</h2>
              <p className="text-sm text-gray-500 mb-4">Cochez ce qui s'applique :</p>
              <div className="space-y-3">
                {['Fatigue chronique', 'Problèmes de sommeil', 'Stress élevé', 'Problèmes digestifs', 'Grignotage compulsif', 'Manque d\'énergie'].map((item) => (
                  <button
                    key={item}
                    onClick={() => toggleArrayField('issues', item)}
                    className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${
                      formData.issues.includes(item)
                      ? 'bg-red-50 border-red-400 ring-1 ring-red-400 dark:bg-red-900/20'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white'
                    }`}
                  >
                    <span>{item}</span>
                    {formData.issues.includes(item) && <Check size={20} className="text-red-500" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-2xl font-bold mb-6 dark:text-white">Votre Motivation</h2>
              <div className="space-y-4">
                {[
                  { val: 'faible', label: 'Je commence doucement', emoji: '😌' },
                  { val: 'moyenne', label: 'Je suis motivé(e)', emoji: '🙂' },
                  { val: 'forte', label: 'Je suis DETERMINÉ(E) !', emoji: '🔥' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    onClick={() => updateField('motivation', opt.val)}
                    className={`w-full p-6 rounded-2xl border flex items-center gap-4 transition-all ${
                       formData.motivation === opt.val
                       ? 'bg-brand-500 text-white border-brand-500 transform scale-105 shadow-lg'
                       : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 dark:text-white grayscale opacity-70 hover:opacity-100 hover:grayscale-0'
                    }`}
                  >
                    <span className="text-4xl">{opt.emoji}</span>
                    <span className="text-lg font-bold">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex justify-between">
         {step > 1 && (
             <button onClick={() => setStep(step - 1)} className="px-6 py-3 font-medium text-gray-500">
                 Retour
             </button>
         )}
         <button 
            onClick={nextStep}
            disabled={step === 1 && (!formData.age || !formData.height || !formData.weight)}
            className="ml-auto bg-brand-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-brand-500/30 flex items-center gap-2 disabled:opacity-50 disabled:shadow-none"
         >
            {step === totalSteps ? 'Générer mon programme' : 'Suivant'} <ChevronRight size={18} />
         </button>
      </div>
    </div>
  );
};

export default OnboardingQuiz;
