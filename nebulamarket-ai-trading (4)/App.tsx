
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, LayoutDashboard, Radio, Server, ShieldAlert } from 'lucide-react';
import { analyzeMarket } from './services/geminiService';
import { fetchRealPrice } from './services/priceService';
import WalletModal from './components/WalletModal';
import Navigation from './components/Navigation';

// Views
import DashboardView from './components/views/DashboardView';
import TerminalView from './components/views/TerminalView';
import IntelligenceView from './components/views/IntelligenceView';
import PortfolioView from './components/views/PortfolioView';

import { 
  BotState, 
  Trade, 
  TradeType, 
  MarketAnalysis, 
  RiskSettings,
  Symbol,
  View
} from './types';
import { 
  INITIAL_BALANCE, 
  CRON_INTERVAL_MS, 
  PRICE_TICK_INTERVAL_MS,
  SIMULATION_DISCLAIMER,
  ASSETS
} from './constants';

const App: React.FC = () => {
  // --- Global State ---
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  
  // Trading State
  const [activeSymbol, setActiveSymbol] = useState<Symbol>('XAUUSD');
  const [enabledSymbols, setEnabledSymbols] = useState<Set<Symbol>>(new Set(['XAUUSD'])); 
  
  const [botState, setBotState] = useState<BotState>({
    isRunning: false,
    balance: INITIAL_BALANCE,
    equity: INITIAL_BALANCE,
    lastRunTime: null,
    statusMessage: "System Standby",
  });

  const [walletModal, setWalletModal] = useState<{ isOpen: boolean; type: 'deposit' | 'withdraw' }>({ 
    isOpen: false, 
    type: 'deposit' 
  });

  const [riskSettings, setRiskSettings] = useState<Record<Symbol, RiskSettings>>(() => {
    const initial: any = {};
    (Object.keys(ASSETS) as Symbol[]).forEach(sym => {
      initial[sym] = { 
        riskPercentage: 1.0, 
        stopLossDistance: ASSETS[sym].DEFAULT_STOP_LOSS,
        takeProfitDistance: ASSETS[sym].DEFAULT_TAKE_PROFIT 
      };
    });
    return initial;
  });

  const [prices, setPrices] = useState<Record<Symbol, number>>(() => {
    const initial: any = {};
    (Object.keys(ASSETS) as Symbol[]).forEach(sym => {
      initial[sym] = ASSETS[sym].INITIAL_PRICE;
    });
    return initial;
  });

  const [trades, setTrades] = useState<Trade[]>([]);
  const [analyses, setAnalyses] = useState<Record<string, MarketAnalysis | null>>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Refs for Bot Loop
  const botStateRef = useRef(botState);
  const pricesRef = useRef(prices);
  const tradesRef = useRef(trades);
  const riskSettingsRef = useRef(riskSettings);
  const enabledSymbolsRef = useRef(enabledSymbols);
  
  useEffect(() => {
    botStateRef.current = botState;
    pricesRef.current = prices;
    tradesRef.current = trades;
    riskSettingsRef.current = riskSettings;
    enabledSymbolsRef.current = enabledSymbols;
  }, [botState, prices, trades, riskSettings, enabledSymbols]);

  // --- Logic ---
  const addLog = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev.slice(-99), { id: Date.now(), time, message, type }]);
  };

  const handleWalletConfirm = (amount: number) => {
    const isDeposit = walletModal.type === 'deposit';
    setBotState(prev => {
        const newBalance = isDeposit ? prev.balance + amount : prev.balance - amount;
        const newEquity = isDeposit ? prev.equity + amount : prev.equity - amount;
        return { ...prev, balance: newBalance, equity: newEquity };
    });
    addLog(`Wallet: ${isDeposit ? 'Deposited' : 'Withdrew'} $${amount.toFixed(2)}`, "success");
  };

  const handleManualOpen = (type: TradeType, lots: number, slDist: number, tpDist: number) => {
    const sym = activeSymbol;
    const price = pricesRef.current[sym];
    
    if (lots <= 0) {
        addLog(`Manual Trade Failed: Invalid lot size.`, "error");
        return;
    }

    const stopLossPrice = type === TradeType.BUY 
        ? price - slDist 
        : price + slDist;
        
    const takeProfitPrice = type === TradeType.BUY
        ? price + tpDist
        : price - tpDist;

    const newTrade: Trade = {
        id: crypto.randomUUID(),
        symbol: sym,
        type: type,
        entryPrice: price,
        lotSize: lots,
        stopLoss: stopLossPrice,
        takeProfit: takeProfitPrice,
        riskPercentage: 0,
        openTime: Date.now(),
        status: 'OPEN',
        pnl: 0
    };

    setTrades(prev => [...prev, newTrade]);
    addLog(`[${sym}] Manual ${type} Opened. ${lots} Lots @ ${price.toFixed(2)}`, "success");
  };

  const handleManualClose = (tradeId: string) => {
      const trade = tradesRef.current.find(t => t.id === tradeId);
      if (!trade || trade.status !== 'OPEN') return;
      
      const currentPrice = pricesRef.current[trade.symbol];
      const contractSize = ASSETS[trade.symbol].CONTRACT_SIZE;
      
      const diff = trade.type === TradeType.BUY 
        ? currentPrice - trade.entryPrice 
        : trade.entryPrice - currentPrice;
      
      const pnl = diff * contractSize * trade.lotSize;

      const closedTrade: Trade = {
          ...trade,
          status: 'CLOSED',
          closePrice: currentPrice,
          closeTime: Date.now(),
          pnl: pnl
      };

      setTrades(prev => prev.map(t => t.id === tradeId ? closedTrade : t));
      
      setBotState(prev => ({
          ...prev,
          balance: prev.balance + pnl,
          equity: prev.balance + pnl
      }));

      addLog(`[${trade.symbol}] Manual Close. PnL: $${pnl.toFixed(2)}`, pnl >= 0 ? "success" : "warning");
  };

  const handleUpdateTrade = (tradeId: string, newSL: number, newTP: number) => {
    setTrades(prev => prev.map(t => {
      if (t.id === tradeId) {
        return { ...t, stopLoss: newSL, takeProfit: newTP };
      }
      return t;
    }));
    addLog(`[Trade Updated] Adjusted SL/TP for trade #${tradeId.slice(0,4)}`, "info");
  };

  const processSymbolLogic = useCallback(async (sym: Symbol, onlyAnalyze: boolean = false) => {
      try {
        if (onlyAnalyze) setIsAnalyzing(true);
        const analysis = await analyzeMarket(sym);
        setAnalyses(prev => ({ ...prev, [sym]: analysis }));
        
        if (onlyAnalyze) {
           addLog(`[${sym}] Analysis Complete. Signal: ${analysis.decision}`, "success");
           setIsAnalyzing(false);
           return;
        }

        const currentTrades = tradesRef.current;
        const activeTrade = currentTrades.find(t => t.status === 'OPEN' && t.symbol === sym);
        const price = pricesRef.current[sym];
        const risk = riskSettingsRef.current[sym];

        if (activeTrade) {
           if (
            (activeTrade.type === TradeType.BUY && analysis.decision === TradeType.SELL) ||
            (activeTrade.type === TradeType.SELL && analysis.decision === TradeType.BUY)
          ) {
            const contractSize = ASSETS[sym].CONTRACT_SIZE;
            const diff = activeTrade.type === TradeType.BUY ? price - activeTrade.entryPrice : activeTrade.entryPrice - price;
            const pnl = diff * contractSize * activeTrade.lotSize;
            
            const closedTrade: Trade = {
              ...activeTrade,
              status: 'CLOSED',
              closePrice: price,
              closeTime: Date.now(),
              pnl
            };

            setTrades(prev => prev.map(t => t.id === closedTrade.id ? closedTrade : t));
            setBotState(prev => ({ ...prev, balance: prev.balance + pnl }));
            addLog(`[${sym}] Closed ${activeTrade.type} on reversal. PnL: $${pnl.toFixed(2)}`, pnl >= 0 ? "success" : "warning");
            return;
          }
        }

        const SENTIMENT_THRESHOLD = 0.1;
        if (!activeTrade && analysis.decision !== TradeType.HOLD) {
          if (Math.abs(analysis.sentimentScore) >= SENTIMENT_THRESHOLD) {
            
            const riskAmount = (botStateRef.current.balance * risk.riskPercentage) / 100;
            const contractSize = ASSETS[sym].CONTRACT_SIZE;
            const lotSize = Number((riskAmount / (risk.stopLossDistance * contractSize)).toFixed(2));
            
            if (lotSize <= 0) {
               addLog(`[${sym}] Lot size too small. skipping.`, "warning");
               return;
            }

            const stopLossPrice = analysis.decision === TradeType.BUY 
              ? price - risk.stopLossDistance 
              : price + risk.stopLossDistance;

            const takeProfitPrice = analysis.decision === TradeType.BUY
              ? price + risk.takeProfitDistance
              : price - risk.takeProfitDistance;

            const newTrade: Trade = {
              id: crypto.randomUUID(),
              symbol: sym,
              type: analysis.decision,
              entryPrice: price,
              lotSize: lotSize,
              stopLoss: stopLossPrice,
              takeProfit: takeProfitPrice,
              riskPercentage: risk.riskPercentage,
              openTime: Date.now(),
              status: 'OPEN',
              pnl: 0
            };
            
            setTrades(prev => [...prev, newTrade]);
            addLog(`[${sym}] Opened ${analysis.decision} ${lotSize} Lots @ ${price.toFixed(2)}`, "success");
          }
        }
      } catch (error) {
        console.error(error);
        if (onlyAnalyze) setIsAnalyzing(false);
      }
  }, []);

  // --- Realtime Price & PnL Loop ---
  useEffect(() => {
    const interval = setInterval(async () => {
      const allSymbols = Object.keys(ASSETS) as Symbol[];
      let floatingPL = 0;
      let closedTradesDueToSLTP: Trade[] = [];
      let currentTrades = [...tradesRef.current];
      
      const newPrices = { ...pricesRef.current };
      await Promise.all(allSymbols.map(async (sym) => {
        newPrices[sym] = await fetchRealPrice(sym);
      }));
      setPrices(newPrices);

      currentTrades = currentTrades.map(trade => {
        if (trade.status === 'OPEN') {
          const currentPrice = newPrices[trade.symbol];
          const contractSize = ASSETS[trade.symbol].CONTRACT_SIZE;
          const diff = trade.type === TradeType.BUY 
            ? currentPrice - trade.entryPrice 
            : trade.entryPrice - currentPrice;
          const profit = diff * contractSize * trade.lotSize; 
          floatingPL += profit;

          let slHit = false;
          if (trade.type === TradeType.BUY && currentPrice <= trade.stopLoss) slHit = true;
          if (trade.type === TradeType.SELL && currentPrice >= trade.stopLoss) slHit = true;

          let tpHit = false;
          if (trade.takeProfit) {
            if (trade.type === TradeType.BUY && currentPrice >= trade.takeProfit) tpHit = true;
            if (trade.type === TradeType.SELL && currentPrice <= trade.takeProfit) tpHit = true;
          }

          if (slHit || tpHit) {
             const closedPnl = profit;
             const closedTrade: Trade = {
                ...trade,
                status: 'CLOSED',
                closePrice: currentPrice,
                closeTime: Date.now(),
                pnl: closedPnl
             };
             closedTradesDueToSLTP.push(closedTrade);
             return closedTrade;
          }
          return { ...trade, pnl: profit };
        }
        return trade;
      });

      setTrades(currentTrades);

      if (closedTradesDueToSLTP.length > 0) {
        const totalClosedPL = closedTradesDueToSLTP.reduce((sum, t) => sum + (t.pnl || 0), 0);
        setBotState(prev => ({
           ...prev,
           balance: prev.balance + totalClosedPL,
           equity: prev.balance + totalClosedPL + floatingPL
        }));
        closedTradesDueToSLTP.forEach(t => {
           const isProfit = (t.pnl || 0) > 0;
           addLog(`[${t.symbol}] ${isProfit ? 'TP Hit' : 'SL Hit'} Closed ${t.type}`, isProfit ? "success" : "error");
        });
      } else {
         setBotState(prev => ({ ...prev, equity: prev.balance + floatingPL }));
      }

    }, PRICE_TICK_INTERVAL_MS * 1.5);

    return () => clearInterval(interval);
  }, []);

  // --- Bot Execution Loop ---
  const executeBotLoop = useCallback(async () => {
    if (!botStateRef.current.isRunning) return;
    const tradingSymbols = Array.from(enabledSymbolsRef.current);
    if (tradingSymbols.length === 0) return;
    for (const sym of tradingSymbols) {
       await processSymbolLogic(sym, false);
    }
    setBotState(prev => ({ ...prev, lastRunTime: Date.now() }));
  }, [processSymbolLogic]);

  useEffect(() => {
    let intervalId: any;
    if (botState.isRunning) {
      intervalId = setInterval(executeBotLoop, CRON_INTERVAL_MS);
    }
    return () => clearInterval(intervalId);
  }, [botState.isRunning, executeBotLoop]);

  // --- Toggle Bot ---
  const toggleGlobalBot = () => {
    if (!process.env.API_KEY) {
      alert("Please provide an API Key.");
      return;
    }
    if (!botState.isRunning) {
      setBotState(prev => ({ ...prev, isRunning: true, statusMessage: "Systems Online" }));
      addLog("Autonomous Trading Systems Engaged.", "success");
      // Add current symbol to trading list immediately if list is empty
      if (enabledSymbols.size === 0) {
        setEnabledSymbols(new Set([activeSymbol]));
      }
    } else {
      setBotState(prev => ({ ...prev, isRunning: false, statusMessage: "Systems Standby" }));
      addLog("Trading Systems Disengaged.", "warning");
    }
  };

  const toggleSymbolBot = (sym: Symbol) => {
    setEnabledSymbols(prev => {
      const next = new Set(prev);
      if (next.has(sym)) {
        next.delete(sym);
        addLog(`[${sym}] Auto-Trading Disabled`, "warning");
      } else {
        next.add(sym);
        addLog(`[${sym}] Auto-Trading Enabled`, "success");
      }
      return next;
    });
  };

  const handleRunAnalysis = async (sym: Symbol) => {
    if (!process.env.API_KEY) {
       alert("API Key missing");
       return;
    }
    await processSymbolLogic(sym, true);
  };

  // --- RENDER ---
  const allAssets = Object.keys(ASSETS) as Symbol[];

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-blue-500/20 flex flex-col bg-black">
      
      <div className="scanline absolute inset-0 pointer-events-none z-50 opacity-10 mix-blend-overlay"></div>

      <WalletModal 
        isOpen={walletModal.isOpen} 
        type={walletModal.type} 
        currentBalance={botState.balance} 
        onClose={() => setWalletModal(prev => ({ ...prev, isOpen: false }))} 
        onConfirm={handleWalletConfirm} 
      />

      {/* --- HEADER --- */}
      <header className="h-14 border-b border-white/5 bg-black/60 backdrop-blur-xl sticky top-0 z-40 flex items-center justify-between px-6 shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="relative">
              <LayoutDashboard className="text-blue-500 group-hover:text-blue-400 transition-colors" size={20} />
              <div className="absolute inset-0 bg-blue-500/50 blur-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <span className="font-bold text-lg tracking-tight text-white font-mono">NEBULA<span className="text-blue-500">.TERMINAL</span></span>
          </div>
          
          <div className="h-6 w-px bg-white/10 mx-2 skew-x-12 hidden md:block"></div>
          
          <div className="hidden md:flex items-center gap-6 text-[10px] font-mono font-medium text-slate-400">
             <div className="flex items-center gap-2">
                <div className={`relative w-2 h-2 rounded-full ${botState.isRunning ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                  {botState.isRunning && <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping"></div>}
                </div>
                <span className={botState.isRunning ? "text-emerald-400" : "text-rose-400"}>
                  {botState.isRunning ? "SYSTEM ONLINE" : "SYSTEM OFFLINE"}
                </span>
             </div>
             <div className="flex items-center gap-2">
                <Radio size={12} className={botState.isRunning ? "text-emerald-400 animate-pulse" : "text-slate-600"} />
                <span>LATENCY: <span className="text-emerald-400">12ms</span></span>
             </div>
             <div className="flex items-center gap-2">
                <Server size={12} className="text-slate-500" />
                <span>NODE: <span className="text-blue-400">US-EAST-4</span></span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
           <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-sm border border-white/5">
             <button 
                onClick={() => setWalletModal({ isOpen: true, type: 'deposit' })} 
                className="text-[10px] font-bold text-slate-300 hover:text-emerald-400 px-3 py-1 rounded-sm hover:bg-white/10 transition-colors tracking-wider"
             >
                DEPOSIT
             </button>
             <div className="w-px h-3 bg-white/10"></div>
             <button 
                onClick={() => setWalletModal({ isOpen: true, type: 'withdraw' })} 
                className="text-[10px] font-bold text-slate-300 hover:text-rose-400 px-3 py-1 rounded-sm hover:bg-white/10 transition-colors tracking-wider"
             >
                WITHDRAW
             </button>
           </div>

           <button 
             onClick={toggleGlobalBot} 
             className={`flex items-center gap-2 px-4 py-1.5 rounded-sm text-[10px] font-bold tracking-widest transition-all shadow-lg ${botState.isRunning ? 'bg-rose-500/10 text-rose-400 border border-rose-500/50 hover:bg-rose-500/20 hover:shadow-rose-900/20' : 'bg-emerald-500 text-black border border-emerald-400 hover:bg-emerald-400 hover:shadow-emerald-900/20'}`}
           >
              {botState.isRunning ? <><Pause size={12}/> MASTER STOP</> : <><Play size={12}/> ENGAGE AUTO-PILOT</>}
           </button>
        </div>
      </header>

      {/* --- ASSET TICKER (Always Visible) --- */}
      <div className="h-10 border-b border-white/5 bg-black/40 flex items-center overflow-x-auto custom-scrollbar px-0 z-30">
         <div className="flex w-full">
         {allAssets.map((sym) => {
            const isActive = activeSymbol === sym;
            const price = prices[sym];
            return (
              <button 
                key={sym}
                onClick={() => {
                    setActiveSymbol(sym);
                    if(currentView === 'DASHBOARD') setCurrentView('TERMINAL');
                }}
                className={`group flex items-center justify-between gap-3 px-4 py-0 h-10 border-r border-white/5 transition-all min-w-[140px] relative overflow-hidden ${
                  isActive 
                    ? 'bg-white/5 text-blue-400' 
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.02]'
                }`}
              >
                 {isActive && <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500 shadow-[0_0_10px_#3b82f6]"></div>}
                 
                 <span className={`text-[10px] font-bold tracking-wider ${isActive ? 'text-white' : ''}`}>{sym}</span>
                 
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-mono text-slate-200">${price?.toLocaleString()}</span>
                 </div>
              </button>
            )
         })}
         </div>
      </div>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <Navigation currentView={currentView} onNavigate={setCurrentView} />

        {/* Content Area */}
        <main className="flex-1 bg-black/20 relative overflow-hidden">
             
             {currentView === 'DASHBOARD' && (
                 <DashboardView 
                    botState={botState} 
                    trades={trades} 
                    prices={prices} 
                    activeSymbol={activeSymbol}
                    onNavigate={setCurrentView}
                 />
             )}

             {currentView === 'TERMINAL' && (
                 <TerminalView 
                    symbol={activeSymbol}
                    prices={prices}
                    trades={trades}
                    riskSettings={riskSettings[activeSymbol]}
                    balance={botState.balance}
                    onRiskUpdate={(s) => setRiskSettings(prev => ({ ...prev, [activeSymbol]: s }))}
                    onManualTrade={handleManualOpen}
                    onCloseTrade={handleManualClose}
                    onUpdateTrade={handleUpdateTrade}
                    isBotActive={enabledSymbols.has(activeSymbol)}
                    onToggleBot={() => toggleSymbolBot(activeSymbol)}
                    isAnalyzing={isAnalyzing}
                    onAnalyze={() => handleRunAnalysis(activeSymbol)}
                 />
             )}

             {currentView === 'INTELLIGENCE' && (
                 <IntelligenceView 
                    activeSymbol={activeSymbol}
                    analysis={analyses[activeSymbol]}
                    isAnalyzing={isAnalyzing}
                    onAnalyze={() => processSymbolLogic(activeSymbol, true)}
                    logs={logs}
                 />
             )}

             {currentView === 'PORTFOLIO' && (
                 <PortfolioView trades={trades} />
             )}
        </main>
      </div>

      {/* FOOTER DISCLAIMER */}
      <footer className="fixed bottom-0 w-full bg-black/90 backdrop-blur-md border-t border-white/5 py-1 px-4 text-[9px] text-slate-600 flex justify-between z-50">
          <span className="flex items-center gap-2"><ShieldAlert size={10}/> {SIMULATION_DISCLAIMER}</span>
          <span className="font-mono opacity-50">NEBULA TERMINAL v4.0.0 [MULTI_VIEW]</span>
      </footer>

    </div>
  );
};

export default App;
