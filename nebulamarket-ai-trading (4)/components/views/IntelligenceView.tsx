
import React from 'react';
import { MarketAnalysis, Symbol } from '../../types';
import { Cpu, Globe } from 'lucide-react';
import EconomicCalendarWidget from '../EconomicCalendarWidget';
import BotActivityLog from '../BotActivityLog';

interface IntelligenceViewProps {
  activeSymbol: Symbol;
  analysis: MarketAnalysis | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  logs: any[];
}

const IntelligenceView: React.FC<IntelligenceViewProps> = ({ activeSymbol, analysis, isAnalyzing, onAnalyze, logs }) => {
  return (
    <div className="p-6 h-full grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in overflow-y-auto custom-scrollbar">
       
       {/* Left Col: AI Core */}
       <div className="flex flex-col gap-6">
          {/* Main Analysis Card */}
          <div className="glass-panel p-6 rounded-lg relative overflow-hidden min-h-[400px]">
              <div className="absolute top-0 right-0 p-32 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none"></div>
              
              <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4 relative z-10">
                  <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Cpu size={18} className="text-purple-400" />
                        <h2 className="text-lg font-bold text-white tracking-tight">Gemini Core Intelligence</h2>
                      </div>
                      <p className="text-slate-500 text-xs font-mono">Real-time market sentiment analysis for {activeSymbol}</p>
                  </div>
                  <button 
                      onClick={onAnalyze}
                      disabled={isAnalyzing}
                      className="bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 px-4 py-2 rounded text-xs font-bold tracking-widest uppercase transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {isAnalyzing ? <span className="animate-pulse">PROCESSING...</span> : <span>RUN DIAGNOSTIC</span>}
                  </button>
              </div>

              {analysis ? (
                  <div className="space-y-6 relative z-10">
                      <div className="grid grid-cols-2 gap-4">
                          <div className="bg-black/30 p-4 rounded border border-white/5">
                              <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Strategic Decision</span>
                              <span className={`text-3xl font-bold font-mono ${analysis.decision === 'BUY' ? 'text-emerald-400' : analysis.decision === 'SELL' ? 'text-rose-400' : 'text-slate-400'}`}>
                                  {analysis.decision}
                              </span>
                          </div>
                          <div className="bg-black/30 p-4 rounded border border-white/5">
                              <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-1">Confidence Score</span>
                              <div className="flex items-end gap-2">
                                  <span className="text-3xl font-bold font-mono text-white">
                                      {Math.abs(analysis.sentimentScore * 100).toFixed(0)}%
                                  </span>
                                  <span className={`text-xs mb-1.5 font-bold ${analysis.sentimentCategory === 'POSITIVE' ? 'text-emerald-400' : analysis.sentimentCategory === 'NEGATIVE' ? 'text-rose-400' : 'text-slate-400'}`}>
                                      {analysis.sentimentCategory}
                                  </span>
                              </div>
                          </div>
                      </div>

                      <div className="bg-white/5 p-4 rounded border border-white/5">
                          <h3 className="text-[10px] text-slate-400 uppercase tracking-widest mb-2">Analysis Reasoning</h3>
                          <p className="text-sm text-slate-200 leading-relaxed font-mono">
                              {analysis.reasoning}
                          </p>
                      </div>

                      <div>
                          <h3 className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Data Sources</h3>
                          <div className="grid grid-cols-1 gap-2">
                              {analysis.sources.map((s, i) => (
                                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded bg-black/20 hover:bg-blue-500/10 border border-white/5 hover:border-blue-500/30 transition-all group">
                                      <Globe size={14} className="text-slate-500 group-hover:text-blue-400 transition-colors"/>
                                      <span className="text-xs text-slate-300 truncate">{s.title}</span>
                                  </a>
                              ))}
                          </div>
                      </div>
                  </div>
              ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-600">
                      <Cpu size={48} className="mb-4 opacity-20" />
                      <span className="text-xs uppercase tracking-widest">Awaiting Analysis Data</span>
                  </div>
              )}
          </div>
       </div>

       {/* Right Col: Logs & Events */}
       <div className="flex flex-col gap-6">
           <div className="h-[400px]">
               <EconomicCalendarWidget />
           </div>
           <div className="flex-1 min-h-[300px]">
               <BotActivityLog logs={logs} />
           </div>
       </div>

    </div>
  );
};

export default IntelligenceView;
