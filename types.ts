export interface NutritionalData {
  productName: string;
  calories: number;
  proteins: number; // grams
  carbs: number; // grams
  fats: number; // grams
  sugar?: number; // grams
  salt?: number; // grams
  fiber?: number; // grams
  score: number; // 0-10
  reason: string;
  advice: string;
}

export interface MealLog extends NutritionalData {
  id: string;
  userId: string; // Linked to user
  timestamp: number;
  imageUrl?: string;
  type: 'scan_meal' | 'scan_barcode';
}

export enum AppView {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  SCANNER = 'SCANNER',
  COACH = 'COACH',
  HISTORY = 'HISTORY',
  RECIPES = 'RECIPES',
  PLAN = 'PLAN',
  SETTINGS = 'SETTINGS'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// --- NOUVEAUX TYPES ---

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  // Stats physiques
  gender: 'homme' | 'femme' | 'autre';
  age: number;
  height: number; // cm
  weight: number; // kg
  // Objectifs & Sport
  goal: 'perte_poids' | 'prise_masse' | 'maintien' | 'sante' | 'performance';
  activityLevel: 'aucun' | 'faible' | 'modere' | 'intense';
  sportType?: string;
  // Santé
  issues: string[]; // Fatigue, Stress, etc.
  dietaryRestrictions: string[]; // Végétarien, Gluten, etc.
  motivation: 'faible' | 'moyenne' | 'forte';
  // Generated Plan
  plan?: NutritionPlan;
}

export interface NutritionPlan {
  dailyCalories: number;
  macroSplit: {
    protein: number; // %
    carbs: number; // %
    fats: number; // %
  };
  waterTarget: number; // Litres
  advice: string;
  dailyMeals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
  };
}

export interface Recipe {
  id: string;
  title: string;
  time: number; // minutes
  calories: number;
  image: string; // emoji or url
  tags: string[];
  ingredients: string[];
  macros: { p: number, c: number, f: number };
}
