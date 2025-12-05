import React, { useState, useEffect } from 'react';
import { AppView, MealLog, UserProfile } from './types';
import { saveLog, getLogs, clearLogs, saveTheme, getTheme, updateLog, deleteLog } from './services/storageService';
import { getCurrentUser, logoutUser } from './services/authService';

// Icons
import { LayoutDashboard, ScanLine, MessageCircleHeart, History as HistoryIcon, Moon, Sun, BookOpen, CalendarHeart, LogOut } from 'lucide-react';

// Components
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import AICoach from './components/AICoach';
import History from './components/History';
import FoodAnalysis from './components/FoodAnalysis';
import Logo from './components/Logo';
import AuthScreen from './components/AuthScreen';
import OnboardingQuiz from './components/OnboardingQuiz';
import DailyPlan from './components/DailyPlan';
import Recipes from './components/Recipes';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.AUTH);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [analysisResult, setAnalysisResult] = useState<MealLog | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Initialize Data & Auth
  useEffect(() => {
    // Theme
    const isDark = getTheme();
    setDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');

    // Auth Check
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
      // Check if onboarding is done (has a plan)
      if (user.plan) {
        setCurrentView(AppView.DASHBOARD);
      } else {
        setCurrentView(AppView.ONBOARDING);
      }
    } else {
      setCurrentView(AppView.AUTH);
    }
    
    setLogs(getLogs());
  }, []);

  const toggleTheme = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    saveTheme(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLoginSuccess = () => {
    const user = getCurrentUser();
    setCurrentUser(user);
    if (user && !user.plan) {
        setCurrentView(AppView.ONBOARDING);
    } else {
        setCurrentView(AppView.DASHBOARD);
    }
  };

  const handleLogout = () => {
    if(confirm("Se déconnecter ?")) {
        logoutUser();
        setCurrentUser(null);
        setCurrentView(AppView.AUTH);
    }
  };

  const handleQuizComplete = (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setCurrentView(AppView.PLAN); // Show the plan immediately after quiz
  };

  // --- Log Logic ---

  const handleScanComplete = (data: MealLog) => {
    const updatedLogs = saveLog(data);
    setLogs(updatedLogs);
    setAnalysisResult(data);
  };

  const handleUpdateLog = (updatedLog: MealLog) => {
    const newLogs = updateLog(updatedLog);
    setLogs(newLogs);
    setAnalysisResult(updatedLog);
  };

  const handleDeleteLog = (id: string) => {
    const newLogs = deleteLog(id);
    setLogs(newLogs);
    if (analysisResult && analysisResult.id === id) {
        setAnalysisResult(null);
    }
  };

  const handleOpenLog = (log: MealLog) => {
    setAnalysisResult(log);
  };

  const handleClearHistory = () => {
    clearLogs();
    setLogs([]);
  };

  // --- View Rendering ---

  if (currentView === AppView.AUTH) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentView === AppView.ONBOARDING && currentUser) {
    return <OnboardingQuiz user={currentUser} onComplete={handleQuizComplete} />;
  }

  const renderView = () => {
    if (analysisResult) {
      return (
        <FoodAnalysis 
          data={analysisResult} 
          onClose={() => setAnalysisResult(null)}
          onUpdate={handleUpdateLog}
          onDelete={handleDeleteLog}
        />
      );
    }

    if (currentView === AppView.SCANNER) {
        return (
            <div className="fixed inset-0 z-50 bg-black">
                <Scanner 
                    onScanComplete={handleScanComplete} 
                    onCancel={() => setCurrentView(AppView.DASHBOARD)} 
                />
            </div>
        );
    }

    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard logs={logs} onScanClick={() => setCurrentView(AppView.SCANNER)} />;
      case AppView.PLAN:
        return currentUser ? <DailyPlan user={currentUser} /> : null;
      case AppView.RECIPES:
        return <Recipes />;
      case AppView.COACH:
        return <AICoach />;
      case AppView.HISTORY:
        return (
            <History 
                logs={logs} 
                onClear={handleClearHistory} 
                onSelect={handleOpenLog} 
                onDelete={handleDeleteLog} 
            />
        );
      default:
        return <Dashboard logs={logs} onScanClick={() => setCurrentView(AppView.SCANNER)} />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-full max-w-md mx-auto bg-gray-50 dark:bg-gray-900 overflow-hidden relative shadow-2xl">
      {/* Top Bar */}
      {!analysisResult && currentView !== AppView.SCANNER && (
        <div className="px-4 pt-4 flex justify-between items-center bg-transparent z-10">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-brand-500" />
            <div className="text-xl font-black text-brand-600 dark:text-brand-400 tracking-tight">NutriZen</div>
          </div>
          <div className="flex gap-2">
             <button onClick={toggleTheme} className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-sm text-gray-600 dark:text-gray-300">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <button onClick={handleLogout} className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-sm text-red-500">
                <LogOut size={20} />
             </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative">
        {renderView()}
      </main>

      {/* Bottom Navigation */}
      {!analysisResult && currentView !== AppView.SCANNER && (
        <nav className="bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 pb-safe pt-2 px-2 shadow-[0_-5px_10px_rgba(0,0,0,0.02)] z-20">
          <div className="flex justify-between items-center h-16">
            <NavButton 
              active={currentView === AppView.DASHBOARD} 
              onClick={() => setCurrentView(AppView.DASHBOARD)} 
              icon={<LayoutDashboard size={22} />} 
              label="Accueil"
            />
            
            <NavButton 
              active={currentView === AppView.PLAN} 
              onClick={() => setCurrentView(AppView.PLAN)} 
              icon={<CalendarHeart size={22} />} 
              label="Plan"
            />

            {/* Floating Scan Button */}
            <div className="relative -top-6">
              <button 
                onClick={() => setCurrentView(AppView.SCANNER)}
                className="bg-brand-500 text-white p-3.5 rounded-full shadow-lg shadow-brand-500/40 hover:scale-105 transition-transform"
              >
                <ScanLine size={26} />
              </button>
            </div>

            <NavButton 
              active={currentView === AppView.RECIPES} 
              onClick={() => setCurrentView(AppView.RECIPES)} 
              icon={<BookOpen size={22} />} 
              label="Recettes"
            />
            
            <NavButton 
              active={currentView === AppView.COACH} 
              onClick={() => setCurrentView(AppView.COACH)} 
              icon={<MessageCircleHeart size={22} />} 
              label="Coach"
            />
          </div>
        </nav>
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center gap-1 w-14 transition-colors ${active ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400 dark:text-gray-600'}`}
  >
    {icon}
    <span className="text-[9px] font-medium">{label}</span>
  </button>
);

export default App;
