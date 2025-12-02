import React, { useState } from 'react';
import { Trade, TradeType, Symbol } from '../types';
import { Activity, X, Check, Pencil, TrendingUp, Wallet, ArrowRight } from 'lucide-react';

interface OpenTradesPanelProps {
  trades: Trade[];
  prices: Record<Symbol, number>;
  onCloseTrade: (tradeId: string) => void;
  onUpdateTrade: (tradeId: string, newSL: number, newTP: number) => void;
}

const TradeRow: React.FC<{ 
  trade: Trade; 
  currentPrice: number; 
  isProfit: boolean; 
  onClose: () => void;
  onUpdate: (id: string, sl: number, tp: number) => void;
}> = ({ trade, currentPrice, isProfit, onClose, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [sl, setSl] = useState<string>(trade.stopLoss.toString());
  const [tp, setTp] = useState<string>(trade.takeProfit?.toString() || '');

  const handleSave = () => {
    const numSL = parseFloat(sl);
    const numTP = parseFloat(tp);
    if (!isNaN(numSL) && !isNaN(numTP)) {
      onUpdate(trade.id, numSL, numTP);
      setIsEditing(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-2 items-center p-2.5 hover:bg-white/[0.03] border-b border-white/5 text-xs group transition-colors">
      
      {/* Symbol & Type */}
      <div className="col-span-3 flex items-center gap-3">
         <div className={`w-0.5 h-6 rounded-full shadow-[0_0_8px] ${trade.type === TradeType.BUY ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-rose-500 shadow-rose-500/50'}`}></div>
         <div>
             <div className="font-bold text-slate-200 tracking-tight font-mono">{trade.symbol}</div>
             <div className={`text-[9px] font-bold uppercase tracking-wider ${trade.type === TradeType.BUY ? 'text-emerald-400' : 'text-rose-400'}`}>{trade.type}</div>
         </div>
      </div>

      {/* Entry / Current */}
      <div className="col-span-4 font-mono flex flex-col justify-center pl-2">
         <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span>{trade.entryPrice.toFixed(2)}</span>
            <ArrowRight size={8} className="text-slate-700"/>
            <span className={isProfit ? 'text-slate-200' : 'text-slate-300'}>{currentPrice.toFixed(2)}</span>
         </div>
      </div>

      {/* SL / TP */}
      <div className="col-span-3 font-mono">
        {!isEditing ? (
            <div className="flex flex-col gap-0.5 cursor-pointer hover:bg-white/5 rounded p-1 transition-colors" onClick={() => setIsEditing(true)}>
                <div className="text-[9px] flex items-center gap-2"><span className="text-rose-500/60 w-3">SL</span> <span className="text-slate-400">{trade.stopLoss.toFixed(2)}</span></div>
                <div className="text-[9px] flex items-center gap-2"><span className="text-emerald-500/60 w-3">TP</span> <span className="text-slate-400">{trade.takeProfit?.toFixed(2) || '-'}</span></div>
            </div>
        ) : (
            <div className="flex flex-col gap-1">
                <input className="bg-black/50 border border-rose-500/30 text-rose-300 text-[9px] px-1 py-0.5 rounded w-full font-mono focus:border-rose-500 outline-none" value={sl} onChange={e => setSl(e.target.value)} />
                <input className="bg-black/50 border border-emerald-500/30 text-emerald-300 text-[9px] px-1 py-0.5 rounded w-full font-mono focus:border-emerald-500 outline-none" value={tp} onChange={e => setTp(e.target.value)} />
                <div className="flex gap-1 mt-0.5">
                   <button onClick={handleSave} className="bg-emerald-500/20 p-0.5 rounded text-emerald-400 hover:bg-emerald-500/30"><Check size={10} /></button>
                   <button onClick={() => setIsEditing(false)} className="bg-slate-700/50 p-0.5 rounded text-slate-400 hover:bg-slate-700"><X size={10} /></button>
                </div>
            </div>
        )}
      </div>

      {/* PnL */}
      <div className="col-span-2 text-right">
        <div className={`font-mono font-bold tracking-tight ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isProfit ? '+' : ''}{(trade.pnl || 0).toFixed(2)}
        </div>
        <div className="text-[9px] text-slate-600 font-mono">USD</div>
      </div>

      {/* Actions */}
      <div className="col-span-0 opacity-0 group-hover:opacity-100 transition-opacity flex justify-end absolute right-2">
          <button 
             onClick={onClose} 
             className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors p-1 rounded"
             title="Close Position"
          >
              <X size={12} />
          </button>
      </div>
    </div>
  );
}

const OpenTradesPanel: React.FC<OpenTradesPanelProps> = ({ trades, prices, onCloseTrade, onUpdateTrade }) => {
  const openTrades = trades.filter(t => t.status === 'OPEN');
  const netPnL = openTrades.reduce((acc, t) => acc + (t.pnl || 0), 0);

  return (
    <div className="glass-panel rounded-sm flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2 border-b border-white/5 flex justify-between items-center bg-black/20">
        <div className="flex items-center gap-2">
            <Activity size={12} className="text-emerald-400" />
            <h3 className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Active Positions</h3>
            <span className="text-[9px] bg-white/5 text-slate-400 px-1.5 py-0.5 rounded-full">{openTrades.length}</span>
        </div>
        <div className={`font-mono text-xs font-medium px-2 py-0.5 rounded bg-black/40 border border-white/5 ${netPnL >= 0 ? 'text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.1)]'}`}>
             {netPnL >= 0 ? '+' : ''}{netPnL.toFixed(2)}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20">
        {openTrades.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-full min-h-[100px] text-slate-600 gap-2">
              <div className="p-3 rounded-full bg-white/5">
                <Wallet size={16} className="opacity-40" />
              </div>
              <span className="text-[10px] uppercase tracking-wide">No active positions</span>
           </div>
        ) : (
          openTrades.map(trade => (
             <TradeRow 
                key={trade.id}
                trade={trade}
                currentPrice={prices[trade.symbol] || trade.entryPrice}
                isProfit={(trade.pnl || 0) >= 0}
                onClose={() => onCloseTrade(trade.id)}
                onUpdate={onUpdateTrade}
             />
          ))
        )}
      </div>
    </div>
  );
};

export default OpenTradesPanel;