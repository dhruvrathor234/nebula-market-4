
import React from 'react';
import TradingViewWidget from '../TradingViewWidget';
import RiskPanel from '../RiskPanel';
import OpenTradesPanel from '../OpenTradesPanel';
import { Symbol, Trade, RiskSettings, TradeType } from '../../types';

interface TerminalViewProps {
  symbol: Symbol;
  prices: Record<Symbol, number>;
  trades: Trade[];
  riskSettings: RiskSettings;
  balance: number;
  onRiskUpdate: (settings: RiskSettings) => void;
  onManualTrade: (type: TradeType, lots: number, slDist: number, tpDist: number) => void;
  onCloseTrade: (id: string) => void;
  onUpdateTrade: (id: string, sl: number, tp: number) => void;
  isBotActive: boolean;
  onToggleBot: () => void;
  isAnalyzing: boolean;
  onAnalyze: () => void;
}

const TerminalView: React.FC<TerminalViewProps> = ({ 
  symbol, 
  prices, 
  trades, 
  riskSettings, 
  balance, 
  onRiskUpdate, 
  onManualTrade,
  onCloseTrade,
  onUpdateTrade,
  isBotActive,
  onToggleBot,
  isAnalyzing,
  onAnalyze
}) => {
  return (
    <div className="p-4 h-full grid grid-cols-12 gap-4 animate-fade-in overflow-hidden">
      
      {/* Main Chart Area */}
      <div className="col-span-12 lg:col-span-9 flex flex-col gap-4 h-full">
         <div className="flex-1 min-h-0 relative">
             <TradingViewWidget symbol={symbol} />
         </div>
         <div className="h-48 lg:h-64">
             <OpenTradesPanel 
                trades={trades} 
                prices={prices} 
                onCloseTrade={onCloseTrade}
                onUpdateTrade={onUpdateTrade}
             />
         </div>
      </div>

      {/* Right Sidebar: Execution */}
      <div className="col-span-12 lg:col-span-3 h-full flex flex-col">
         <RiskPanel 
            symbol={symbol}
            settings={riskSettings}
            onUpdate={onRiskUpdate}
            balance={balance}
            onManualTrade={onManualTrade}
            isBotActive={isBotActive}
            onToggleBot={onToggleBot}
            isAnalyzing={isAnalyzing}
            onAnalyze={onAnalyze}
         />
      </div>
    </div>
  );
};

export default TerminalView;
