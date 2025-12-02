import React, { useEffect, useRef, memo } from 'react';
import { CalendarClock } from 'lucide-react';

const EconomicCalendarWidget: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
      script.type = "text/javascript";
      script.async = true;
      script.innerHTML = JSON.stringify({
        "colorTheme": "dark",
        "isTransparent": true,
        "width": "100%",
        "height": "100%",
        "locale": "en",
        "importanceFilter": "0,1",
        "currencyFilter": "USD,EUR,GBP,JPY",
        "hide_top_toolbar": true
      });
      containerRef.current.appendChild(script);
    }
  }, []);

  return (
    <div className="glass-panel rounded-sm shadow-lg h-[300px] flex flex-col overflow-hidden">
       <div className="px-3 py-2 border-b border-white/5 bg-black/40 flex items-center gap-2">
          <CalendarClock size={12} className="text-slate-400" />
          <h3 className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Global Events</h3>
       </div>
       <div className="flex-1 w-full bg-black/20" ref={containerRef}></div>
    </div>
  );
};

export default memo(EconomicCalendarWidget);