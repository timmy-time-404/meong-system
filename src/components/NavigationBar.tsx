import { Building2, Users, Award, BookOpen, LogOut, User } from 'lucide-react';
import { useAuth } from './AuthContext';

// Tambahkan 'employees' ke tipe View
type View = 'dashboard' | 'employees' | 'organization' | 'competency' | 'training';

interface NavigationBarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export function NavigationBar({ currentView, onViewChange }: NavigationBarProps) {
  const { user, signOut } = useAuth();
  
  const navItems = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: Building2 },
    // Item Menu Baru untuk Employee List
    { id: 'employees' as View, label: 'Employees', icon: User },
    { id: 'organization' as View, label: 'Org Structure', icon: Users }, // Sedikit dipersingkat labelnya agar muat
    { id: 'competency' as View, label: 'Competency', icon: Award },
    { id: 'training' as View, label: 'Training', icon: BookOpen },
  ];

  return (
    <div className="bg-white border-b border-neutral-200">
      <div className="max-w-[1400px] mx-auto px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#9a4a1d] flex items-center justify-center">
              <span className="text-white font-bold">M</span>
            </div>
            <div>
              <span className="text-neutral-900 font-semibold tracking-tight block">MEONG HRIS</span>
              {user && (
                <span className="text-xs text-neutral-500 block">{user.name} • {user.role}</span>
              )}
            </div>
          </div>
          
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`
                    px-3 py-2 rounded-lg transition-all duration-200 flex items-center gap-2
                    ${isActive 
                      ? 'bg-[#9a4a1d] text-white shadow-sm' 
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
            
            <div className="h-6 w-px bg-neutral-200 mx-2"></div>

            <button
              onClick={() => signOut()}
              className="px-3 py-2 rounded-lg text-neutral-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200 flex items-center gap-2"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span className="text-sm font-medium hidden md:inline">Sign Out</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}