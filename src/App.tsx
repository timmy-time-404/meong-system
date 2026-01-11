import { useState, useEffect } from 'react';
import { NavigationBar } from './components/NavigationBar';
import { Dashboard } from './components/Dashboard';
import { OrganizationStructure } from './components/OrganizationStructure';
import { CompetencyManagement } from './components/CompetencyManagement';
import { TrainingWorkflow } from './components/TrainingWorkflow';
import { EmployeeList } from './components/EmployeeList';
import { AuthPage } from './components/AuthPage';
import { useAuth, AuthProvider } from './components/AuthContext'; // Import Provider

type View = 'dashboard' | 'employees' | 'organization' | 'competency' | 'training';

// Komponen Internal (Anak)
function AppContent() {
  // useAuth() AMAN dipanggil di sini karena AppContent
  // akan dipanggil DI DALAM AuthProvider di bawah.
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'employees': return <EmployeeList />;
      case 'organization': return <OrganizationStructure />;
      case 'competency': return <CompetencyManagement />;
      case 'training': return <TrainingWorkflow />;
      default: return <Dashboard />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#9a4a1d]"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
      <NavigationBar currentView={currentView} onViewChange={setCurrentView} />
      <main className="max-w-[1400px] mx-auto px-8 py-8">
        {renderView()}
      </main>
    </div>
  );
}

// Komponen Utama (Root)
export default function App() {
  return (
    // PASTIIN INI MEMBUNGKUS AppContent
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}