
import React, { useState, useEffect } from 'react';
import { Settings, Shield, Target, Zap, Activity, Cpu, Power, Search } from 'lucide-react';
import { RiskSettings, Symbol, TradeType } from '../types';
import { ASSETS } from '../constants';

interface RiskPanelProps {
  symbol: Symbol;
  settings: RiskSettings;
  onUpdate: (settings: RiskSettings) => void;
  balance: number;
  onManualTrade: (type: TradeType, lots: number, slDist: number, tpDist: number) => void;
  isBotActive: boolean;
  onToggleBot: () => void;
  isAnalyzing: boolean;
  onAnalyze: () => void;
}

const RiskPanel: React.FC<RiskPanelProps> = ({ 
  symbol, 
  settings, 
  onUpdate, 
  balance, 
  onManualTrade,
  isBotActive,
  onToggleBot,
  isAnalyzing,
  onAnalyze
}) => {
  
  const contractSize = ASSETS[symbol].CONTRACT_SIZE;
  const riskAmount = (balance * settings.riskPercentage) / 100;
  const estimatedLotSize = riskAmount / (settings.stopLossDistance * contractSize);

  const [manualLots, setManualLots] = useState(0.1);
  const [manualSL, setManualSL] = useState(settings.stopLossDistance);
  const [manualTP, setManualTP] = useState(settings.takeProfitDistance);

  useEffect(() => {
    setManualSL(ASSETS[symbol].DEFAULT_STOP_LOSS);
    setManualTP(ASSETS[symbol].DEFAULT_TAKE_PROFIT);
  }, [symbol]);

  const handleChange = (key: keyof RiskSettings, value: number) => {
    onUpdate({ ...settings, [key]: value });
  };

  return (
    <div className="glass-panel rounded-sm flex flex-col h-full">
      {/* Header */}
      <div className="px-3 py-2 border-b border-white/5 flex justify-between items-center bg-black/20">
        <div className="flex items-center gap-2">
            <Settings size={12} className="text-blue-400" />
            <h3 className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Execution & Risk</h3>
        </div>
        <div className="text-[10px] text-blue-400/80 font-mono bg-blue-500/10 px-1.5 rounded border border-blue-500/20">
            {symbol}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-5 flex-1 overflow-y-auto custom-scrollbar">
        {/* Automated Parameters */}
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">AI Guardrails</span>
            </div>

            {/* Risk Slider */}
            <div className="group">
                <div className="flex justify-between text-[10px] mb-2 font-mono">
                    <span className="text-slate-400">Risk %</span>
                    <span className="text-blue-400">{settings.riskPercentage}% <span className="text-slate-600 opacity-50">(${riskAmount.toFixed(0)})</span></span>
                </div>
                <input 
                  type="range" min="0.1" max="5" step="0.1"
                  value={settings.riskPercentage}
                  onChange={(e) => handleChange('riskPercentage', parseFloat(e.target.value))}
                  className="w-full h-0.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
            </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="group">
                    <div className="flex justify-between text-[10px] mb-2 font-mono">
                        <span className="text-slate-400">SL (pts)</span>
                        <span className="text-rose-400">{settings.stopLossDistance}</span>
                    </div>
                    <input 
                    type="range" min="0.1" max={symbol === 'BTCUSD' ? 2000 : 100} step="0.1"
                    value={settings.stopLossDistance}
                    onChange={(e) => handleChange('stopLossDistance', parseFloat(e.target.value))}
                    className="w-full h-0.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                <div className="group">
                    <div className="flex justify-between text-[10px] mb-2 font-mono">
                        <span className="text-slate-400">TP (pts)</span>
                        <span className="text-emerald-400">{settings.takeProfitDistance}</span>
                    </div>
                    <input 
                    type="range" min="0.1" max={symbol === 'BTCUSD' ? 5000 : 200} step="0.1"
                    value={settings.takeProfitDistance}
                    onChange={(e) => handleChange('takeProfitDistance', parseFloat(e.target.value))}
                    className="w-full h-0.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
            </div>
            
            <div className="flex justify-between items-center p-2 rounded bg-white/[0.02] border border-white/5">
                 <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Auto-Lot Calc</span>
                 <span className="font-mono text-xs text-blue-300">{estimatedLotSize.toFixed(2)}</span>
            </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

        {/* Manual Section */}
        <div className="flex flex-col gap-3">
             <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-1 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Manual Override</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
                 <div className="bg-black/40 p-1.5 rounded border border-white/5 hover:border-white/10 transition-colors">
                    <label className="text-[8px] text-slate-500 block mb-1 uppercase tracking-wider text-center">Lots</label>
                    <input type="number" step="0.01" value={manualLots} onChange={(e) => setManualLots(parseFloat(e.target.value))} className="w-full bg-transparent text-sm font-mono text-white outline-none text-center focus:text-purple-400 transition-colors" />
                 </div>
                 <div className="bg-black/40 p-1.5 rounded border border-white/5 hover:border-white/10 transition-colors">
                    <label className="text-[8px] text-rose-500/70 block mb-1 uppercase tracking-wider text-center">SL Pts</label>
                    <input type="number" step="0.1" value={manualSL} onChange={(e) => setManualSL(parseFloat(e.target.value))} className="w-full bg-transparent text-sm font-mono text-white outline-none text-center focus:text-rose-400 transition-colors" />
                 </div>
                 <div className="bg-black/40 p-1.5 rounded border border-white/5 hover:border-white/10 transition-colors">
                    <label className="text-[8px] text-emerald-500/70 block mb-1 uppercase tracking-wider text-center">TP Pts</label>
                    <input type="number" step="0.1" value={manualTP} onChange={(e) => setManualTP(parseFloat(e.target.value))} className="w-full bg-transparent text-sm font-mono text-white outline-none text-center focus:text-emerald-400 transition-colors" />
                 </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
                <button 
                  onClick={() => onManualTrade(TradeType.BUY, manualLots, manualSL, manualTP)}
                  className="group relative overflow-hidden bg-emerald-900/10 hover:bg-emerald-900/20 border border-emerald-500/20 hover:border-emerald-500/50 py-3 rounded-sm transition-all"
                >
                  <div className="absolute inset-0 bg-emerald-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                  <div className="relative flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 group-hover:text-emerald-300">
                    <Zap size={12} fill="currentColor" /> Buy
                  </div>
                </button>
                <button 
                  onClick={() => onManualTrade(TradeType.SELL, manualLots, manualSL, manualTP)}
                  className="group relative overflow-hidden bg-rose-900/10 hover:bg-rose-900/20 border border-rose-500/20 hover:border-rose-500/50 py-3 rounded-sm transition-all"
                >
                  <div className="absolute inset-0 bg-rose-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                  <div className="relative flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400 group-hover:text-rose-300">
                    <Activity size={12} /> Sell
                  </div>
                </button>
            </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

        {/* Autonomous Control Section */}
        <div className="flex flex-col gap-3">
             <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Autonomous Control</span>
            </div>
            
            <div className="space-y-2">
                 {/* Auto Toggle */}
                 <button 
                    onClick={onToggleBot}
                    className={`w-full flex items-center justify-between p-2 rounded border transition-all ${isBotActive ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-black/40 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                 >
                    <div className="flex items-center gap-2">
                       <Power size={12} className={isBotActive ? 'text-emerald-400' : 'text-slate-500'} />
                       <span className="text-[10px] uppercase font-bold tracking-wider">Auto-Trade {symbol}</span>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${isBotActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-700'}`}></div>
                 </button>

                 {/* Run Analysis */}
                 <button 
                    onClick={onAnalyze}
                    disabled={isAnalyzing}
                    className="w-full flex items-center justify-center gap-2 p-2 rounded border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 transition-colors"
                 >
                    {isAnalyzing ? (
                       <>
                         <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                         <span className="text-[10px] uppercase font-bold tracking-wider">Analyzing...</span>
                       </>
                    ) : (
                       <>
                         <Cpu size={12} />
                         <span className="text-[10px] uppercase font-bold tracking-wider">Run AI Analysis</span>
                       </>
                    )}
                 </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default RiskPanel;
