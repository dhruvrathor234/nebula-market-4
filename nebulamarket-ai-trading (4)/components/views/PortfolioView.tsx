
import React from 'react';
import { Trade } from '../../types';
import { History, TrendingUp } from 'lucide-react';

interface PortfolioViewProps {
  trades: Trade[];
}

const PortfolioView: React.FC<PortfolioViewProps> = ({ trades }) => {
  const closedTrades = trades.filter(t => t.status === 'CLOSED').reverse();
  const openTrades = trades.filter(t => t.status === 'OPEN').reverse();

  // Calculate Totals
  const openPnL = openTrades.reduce((acc, t) => acc + (t.pnl || 0), 0);
  const closedPnL = closedTrades.reduce((acc, t) => acc + (t.pnl || 0), 0);

  return (
    <div className="p-6 h-full overflow-y-auto custom-scrollbar animate-fade-in space-y-8">
      
      {/* Header & Summary */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
           <div>
              <h1 className="text-2xl font-bold text-white tracking-tight mb-1">Portfolio Ledger</h1>
              <p className="text-slate-500 text-xs font-mono">Comprehensive record of all market executions.</p>
           </div>
           
           <div className="glass-panel px-5 py-3 rounded-lg flex items-center gap-6 border-white/10">
               <div className="flex flex-col items-end">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Total Realized PnL</span>
                  <span className={`text-lg font-mono font-bold leading-none ${closedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {closedPnL >= 0 ? '+' : ''}{closedPnL.toFixed(2)} USD
                  </span>
               </div>
               <div className="w-px h-8 bg-white/10"></div>
               <div className="flex flex-col items-end">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Floating PnL</span>
                  <span className={`text-lg font-mono font-bold leading-none ${openPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {openPnL >= 0 ? '+' : ''}{openPnL.toFixed(2)} USD
                  </span>
               </div>
           </div>
      </div>

      {/* Open Positions Table */}
      <div className="glass-panel rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 bg-black/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-blue-400" />
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Active Positions</h3>
              </div>
              <div className={`font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/5 border border-white/5 shadow-inner ${openPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                 Net: {openPnL >= 0 ? '+' : ''}{openPnL.toFixed(2)}
              </div>
          </div>
          <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                  <thead className="text-slate-500 bg-white/5">
                      <tr>
                          <th className="p-3 font-medium uppercase tracking-wider">Time</th>
                          <th className="p-3 font-medium uppercase tracking-wider">Symbol</th>
                          <th className="p-3 font-medium uppercase tracking-wider">Type</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">Size</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">Entry</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">PnL (USD)</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                      {openTrades.length === 0 ? (
                          <tr><td colSpan={6} className="p-8 text-center text-slate-600">No active positions</td></tr>
                      ) : (
                          openTrades.map(trade => (
                              <tr key={trade.id} className="hover:bg-white/5 transition-colors">
                                  <td className="p-3 text-slate-400">{new Date(trade.openTime).toLocaleString()}</td>
                                  <td className="p-3 font-bold text-white">{trade.symbol}</td>
                                  <td className={`p-3 font-bold ${trade.type === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>{trade.type}</td>
                                  <td className="p-3 text-right text-slate-300">{trade.lotSize}</td>
                                  <td className="p-3 text-right text-slate-300">{trade.entryPrice.toFixed(2)}</td>
                                  <td className={`p-3 text-right font-bold ${(trade.pnl || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                      {(trade.pnl || 0) >= 0 ? '+' : ''}{(trade.pnl || 0).toFixed(2)}
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 bg-black/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                  <History size={16} className="text-purple-400" />
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Execution History</h3>
              </div>
              <div className={`font-mono text-xs font-bold px-2 py-0.5 rounded bg-white/5 border border-white/5 shadow-inner ${closedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                 Net: {closedPnL >= 0 ? '+' : ''}{closedPnL.toFixed(2)}
              </div>
          </div>
          <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                  <thead className="text-slate-500 bg-white/5">
                      <tr>
                          <th className="p-3 font-medium uppercase tracking-wider">Close Time</th>
                          <th className="p-3 font-medium uppercase tracking-wider">Symbol</th>
                          <th className="p-3 font-medium uppercase tracking-wider">Type</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">Size</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">Entry</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">Close</th>
                          <th className="p-3 font-medium uppercase tracking-wider text-right">PnL (USD)</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                      {closedTrades.length === 0 ? (
                          <tr><td colSpan={7} className="p-8 text-center text-slate-600">No historical data</td></tr>
                      ) : (
                          closedTrades.map(trade => (
                              <tr key={trade.id} className="hover:bg-white/5 transition-colors">
                                  <td className="p-3 text-slate-400">{new Date(trade.closeTime || 0).toLocaleString()}</td>
                                  <td className="p-3 font-bold text-white">{trade.symbol}</td>
                                  <td className={`p-3 font-bold ${trade.type === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>{trade.type}</td>
                                  <td className="p-3 text-right text-slate-300">{trade.lotSize}</td>
                                  <td className="p-3 text-right text-slate-300">{trade.entryPrice.toFixed(2)}</td>
                                  <td className="p-3 text-right text-slate-300">{trade.closePrice?.toFixed(2)}</td>
                                  <td className={`p-3 text-right font-bold ${(trade.pnl || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                      {(trade.pnl || 0) >= 0 ? '+' : ''}{(trade.pnl || 0).toFixed(2)}
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      </div>
    </div>
  );
};

export default PortfolioView;
