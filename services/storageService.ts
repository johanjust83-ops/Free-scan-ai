import { MealLog } from "../types";

const STORAGE_KEY = 'nutrizen_logs';
const THEME_KEY = 'nutrizen_theme';

export const saveLog = (log: MealLog) => {
  const existing = getLogs();
  const updated = [log, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const getLogs = (): MealLog[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const updateLog = (updatedLog: MealLog) => {
  const existing = getLogs();
  const updated = existing.map(log => log.id === updatedLog.id ? updatedLog : log);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteLog = (id: string) => {
  const existing = getLogs();
  const updated = existing.filter(log => log.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const clearLogs = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const saveTheme = (isDark: boolean) => {
  localStorage.setItem(THEME_KEY, JSON.stringify(isDark));
};

export const getTheme = (): boolean => {
  const data = localStorage.getItem(THEME_KEY);
  // Default to system preference if not set
  if (data === null) {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return JSON.parse(data);
};