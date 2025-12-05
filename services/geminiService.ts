import { GoogleGenAI, Type, Schema } from "@google/genai";
import { NutritionalData, UserProfile, NutritionPlan } from "../types";

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const NUTRITION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    productName: { type: Type.STRING, description: "Nom court du plat ou du produit." },
    calories: { type: Type.NUMBER, description: "Estimation des calories totales." },
    proteins: { type: Type.NUMBER, description: "Protéines en grammes." },
    carbs: { type: Type.NUMBER, description: "Glucides en grammes." },
    fats: { type: Type.NUMBER, description: "Lipides en grammes." },
    sugar: { type: Type.NUMBER, description: "Sucres en grammes (estimation)." },
    salt: { type: Type.NUMBER, description: "Sel en grammes (estimation)." },
    fiber: { type: Type.NUMBER, description: "Fibres en grammes (estimation)." },
    score: { type: Type.NUMBER, description: "Note de santé de 0 (mauvais) à 10 (excellent)." },
    reason: { type: Type.STRING, description: "Courte explication de la note (ex: Trop gras, Equilibré)." },
    advice: { type: Type.STRING, description: "Un conseil simple et actionnable pour améliorer ce repas." },
  },
  required: ["productName", "calories", "proteins", "carbs", "fats", "score", "reason", "advice"],
};

const PLAN_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    dailyCalories: { type: Type.NUMBER },
    macroSplit: {
      type: Type.OBJECT,
      properties: {
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fats: { type: Type.NUMBER }
      }
    },
    waterTarget: { type: Type.NUMBER },
    advice: { type: Type.STRING },
    dailyMeals: {
      type: Type.OBJECT,
      properties: {
        breakfast: { type: Type.STRING },
        lunch: { type: Type.STRING },
        dinner: { type: Type.STRING },
        snack: { type: Type.STRING }
      }
    }
  }
};

export const analyzeFoodImage = async (base64Image: string, mode: 'meal' | 'barcode'): Promise<NutritionalData> => {
  const modelName = 'gemini-2.5-flash';
  
  let promptText = "";
  if (mode === 'meal') {
    promptText = "Analyse cette photo de repas. Estime les valeurs nutritionnelles pour une portion standard. Sois aussi précis que possible. Donne une note santé sur 10 et un conseil constructif.";
  } else {
    promptText = "Ceci est une photo d'un produit (code-barre ou packaging). Identifie le produit, retrouve ses valeurs nutritionnelles moyennes pour 100g ou par portion. Donne une note santé sur 10.";
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: promptText }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: NUTRITION_SCHEMA,
        temperature: 0.4, 
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as NutritionalData;
    }
    throw new Error("Pas de réponse texte de l'IA");
  } catch (error) {
    console.error("Erreur Gemini Analysis:", error);
    throw new Error("Impossible d'analyser l'image. Veuillez réessayer.");
  }
};

export const generateUserPlan = async (profile: UserProfile): Promise<NutritionPlan> => {
  const modelName = 'gemini-2.5-flash';

  const prompt = `
    Crée un plan nutritionnel personnalisé pour cet utilisateur :
    - Sexe: ${profile.gender}
    - Age: ${profile.age}
    - Taille: ${profile.height}cm
    - Poids: ${profile.weight}kg
    - Objectif: ${profile.goal}
    - Activité: ${profile.activityLevel}
    - Restrictions: ${profile.dietaryRestrictions.join(', ')}
    - Problèmes: ${profile.issues.join(', ')}

    Calcule les calories journalières précises.
    Donne un exemple de repas pour une journée type (Petit dej, dej, diner, collation) adapté à ses gouts.
    Donne un conseil global de motivation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: PLAN_SCHEMA,
        temperature: 0.7
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as NutritionPlan;
    }
    throw new Error("Erreur génération plan");
  } catch (error) {
    console.error(error);
    // Fallback data in case of AI failure to avoid app crash
    return {
      dailyCalories: 2000,
      macroSplit: { protein: 30, carbs: 40, fats: 30 },
      waterTarget: 2,
      advice: "Mangez équilibré et varié.",
      dailyMeals: {
        breakfast: "Avoine et fruits",
        lunch: "Poulet et riz",
        dinner: "Poisson et légumes",
        snack: "Amandes"
      }
    };
  }
};

export const getCoachResponse = async (history: { role: string, parts: { text: string }[] }[], newMessage: string, userContext?: UserProfile) => {
  const modelName = 'gemini-2.5-flash';
  
  let systemInstruction = "Tu es 'NutriCoach', un assistant nutritionnel bienveillant. Tu aides l'utilisateur à manger mieux sans le juger. Tes réponses sont courtes, encourageantes et pratiques. Tu parles français.";
  
  if (userContext) {
    systemInstruction += ` L'utilisateur s'appelle ${userContext.name}, veut ${userContext.goal}. Il est ${userContext.dietaryRestrictions.join(', ')}. Adapte tes conseils.`;
  }

  try {
    const chat = ai.chats.create({
      model: modelName,
      history: history,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Erreur Gemini Chat:", error);
    return "Désolé, je n'arrive pas à réfléchir pour le moment. Réessaie plus tard !";
  }
};
