
import React from 'react';
import { LayoutDashboard, Terminal, BrainCircuit, Wallet, Settings } from 'lucide-react';
import { View } from '../types';

interface NavigationProps {
  currentView: View;
  onNavigate: (view: View) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems: { id: View; icon: any; label: string }[] = [
    { id: 'DASHBOARD', icon: LayoutDashboard, label: 'Overview' },
    { id: 'TERMINAL', icon: Terminal, label: 'Terminal' },
    { id: 'INTELLIGENCE', icon: BrainCircuit, label: 'Intelligence' },
    { id: 'PORTFOLIO', icon: Wallet, label: 'Portfolio' },
  ];

  return (
    <nav className="w-16 lg:w-64 border-r border-white/5 bg-black/40 backdrop-blur-xl h-[calc(100vh-3.5rem)] flex flex-col justify-between py-6 transition-all duration-300">
      <div className="flex flex-col gap-2 px-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex items-center gap-4 px-3 py-3 rounded-md transition-all duration-200 group ${
              currentView === item.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <item.icon size={20} className={currentView === item.id ? "animate-pulse-soft" : "opacity-70 group-hover:opacity-100"} />
            <span className={`text-sm font-medium tracking-wide hidden lg:block ${currentView === item.id ? "font-bold" : ""}`}>
              {item.label}
            </span>
            {currentView === item.id && (
              <div className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]"></div>
            )}
          </button>
        ))}
      </div>

      <div className="px-3">
        <button className="flex items-center gap-4 px-3 py-3 text-slate-600 hover:text-slate-400 transition-colors w-full">
           <Settings size={20} />
           <span className="text-xs font-medium tracking-wide hidden lg:block">System Config</span>
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
