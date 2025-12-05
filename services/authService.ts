import { UserProfile } from "../types";

const USERS_KEY = 'nutrizen_users';
const SESSION_KEY = 'nutrizen_session';

// --- AUTHENTIFICATION ---

export const registerUser = (email: string, password: string, name: string): UserProfile => {
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    throw new Error("Cet email est déjà utilisé.");
  }

  const newUser: UserProfile = {
    id: Date.now().toString(),
    email,
    name,
    // Valeurs par défaut avant le quiz
    gender: 'autre',
    age: 0,
    height: 0,
    weight: 0,
    goal: 'sante',
    activityLevel: 'aucun',
    issues: [],
    dietaryRestrictions: [],
    motivation: 'moyenne'
  };

  // Sauvegarde (Simule une DB avec mot de passe haché - ici simplifié)
  const dbEntry = { ...newUser, password }; 
  users.push(dbEntry);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // Auto login
  loginUser(email, password);
  
  return newUser;
};

export const loginUser = (email: string, password: string): UserProfile => {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  // Création session
  const { password: _, ...safeUser } = user; // Retirer le mdp de l'objet session
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  return safeUser as UserProfile;
};

export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): UserProfile | null => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

// --- GESTION PROFIL ---

export const updateUserProfile = (profile: UserProfile) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === profile.id);
  
  if (index !== -1) {
    // Garder le mot de passe existant
    const password = users[index].password;
    users[index] = { ...profile, password };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Mettre à jour la session courante
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
  }
};

// Helpers
const getUsers = (): any[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};
