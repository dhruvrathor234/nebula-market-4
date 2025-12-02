
import React from 'react';
import { BotState, Trade, Symbol, View } from '../../types';
import StatsCard from '../StatsCard';
import { Wallet, Coins, TrendingUp, Activity, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../../constants';
import TradeLog from '../TradeLog';

interface DashboardViewProps {
  botState: BotState;
  trades: Trade[];
  prices: Record<Symbol, number>;
  activeSymbol: Symbol;
  onNavigate: (view: View) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ botState, trades, prices, activeSymbol, onNavigate }) => {
  const closedTrades = trades.filter(t => t.status === 'CLOSED');
  const winRate = closedTrades.length > 0 
    ? (closedTrades.filter(t => (t.pnl || 0) > 0).length / closedTrades.length) * 100 
    : 0;
  
  const totalPnL = closedTrades.reduce((acc, t) => acc + (t.pnl || 0), 0);

  return (
    <div className="p-6 space-y-6 animate-fade-in h-full overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
           <h1 className="text-2xl font-bold text-white tracking-tight mb-1">Command Center</h1>
           <p className="text-slate-500 text-xs font-mono">Overview of trading performance and system status.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
            title="Total Equity" 
            value={`$${botState.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} 
            icon={Wallet} 
            trend={botState.equity >= botState.balance ? 'up' : 'down'}
            highlight
        />
        <StatsCard 
            title="Available Margin" 
            value={`$${botState.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} 
            icon={Coins} 
        />
        <StatsCard 
            title="Net Profit (All Time)" 
            value={`${totalPnL >= 0 ? '+' : ''}$${totalPnL.toFixed(2)}`} 
            icon={TrendingUp}
            trend={totalPnL >= 0 ? 'up' : 'down'}
        />
        <StatsCard 
            title="Win Rate" 
            value={`${winRate.toFixed(1)}%`} 
            icon={Activity} 
            subtext={`${closedTrades.length} executed trades`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
        {/* Market Watch Summary */}
        <div className="lg:col-span-2 glass-panel rounded-lg p-5 flex flex-col relative overflow-hidden">
           <div className="flex justify-between items-center mb-4">
               <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Market Watch</h3>
               <button onClick={() => onNavigate('TERMINAL')} className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  OPEN TERMINAL <ArrowUpRight size={10} />
               </button>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto custom-scrollbar pr-2">
              {(Object.keys(ASSETS) as Symbol[]).map(sym => (
                  <div key={sym} className="bg-white/5 border border-white/5 p-3 rounded hover:bg-white/10 transition-colors cursor-pointer group" onClick={() => onNavigate('TERMINAL')}>
                      <div className="flex justify-between items-start mb-2">
                          <span className="font-bold text-xs text-slate-300">{sym}</span>
                          <span className={`text-[10px] font-mono ${(prices[sym] || 0) > ASSETS[sym].INITIAL_PRICE ? 'text-emerald-400' : 'text-rose-400'}`}>
                             {((prices[sym] || 0) > ASSETS[sym].INITIAL_PRICE ? '+' : '') + (((prices[sym] || 0) - ASSETS[sym].INITIAL_PRICE) / ASSETS[sym].INITIAL_PRICE * 100).toFixed(2)}%
                          </span>
                      </div>
                      <div className="text-lg font-mono text-white group-hover:text-blue-400 transition-colors">
                          ${prices[sym]?.toLocaleString()}
                      </div>
                  </div>
              ))}
           </div>
        </div>

        {/* Recent Activity Mini */}
        <div className="glass-panel rounded-lg flex flex-col overflow-hidden">
            <TradeLog trades={trades} />
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
