import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  subtext?: string;
  highlight?: boolean;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, subtext, highlight }) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-emerald-400';
    if (trend === 'down') return 'text-rose-400';
    return 'text-slate-400';
  };

  return (
    <div className={`glass-panel p-5 rounded-sm relative overflow-hidden group transition-all duration-300 hover:border-white/20 ${highlight ? 'border-blue-500/30 bg-blue-900/5' : ''}`}>
      {highlight && <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>}
      
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <div className="flex justify-between items-start mb-3 z-10 relative">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</span>
        <div className={`p-1.5 rounded-md ${highlight ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-slate-400'} group-hover:scale-110 transition-transform`}>
           <Icon size={14} />
        </div>
      </div>
      
      <div className="z-10 relative">
        <div className={`text-2xl font-mono font-medium tracking-tight ${getTrendColor()} ${highlight ? 'text-blue-50' : 'text-slate-100'}`}>
          {value}
        </div>
        {subtext && (
          <div className="flex items-center gap-1.5 mt-2">
             {trend === 'up' && <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[4px] border-b-emerald-500"></div>}
             {trend === 'down' && <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-rose-500"></div>}
             <div className="text-[10px] text-slate-500 font-mono tracking-wide">{subtext}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;