import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';

export default function Controls({ config, setConfig, onRunAll, onStep, onReset, isDone, isRunning }) {
  
  const toggleForwarding = () => {
    setConfig(prev => ({ ...prev, forwarding: !prev.forwarding }));
    onReset();
  };

  const setStages = (stages) => {
    setConfig(prev => ({ ...prev, stages }));
    onReset();
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-4 lg:gap-8">
      
      {/* Configuration Toggles */}
      <div 
        className="flex items-center gap-4 lg:gap-8 lg:pr-8"
        style={{ borderRight: '1px solid rgba(255,255,255,0.1)' }}
      >
        
        {/* Architecture Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Arch</span>
          <div 
            className="p-0.5 rounded-lg flex text-sm font-semibold"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          >
            <button
              onClick={() => setStages(4)}
              className="px-3.5 py-1.5 rounded-md transition-all duration-300"
              style={{
                background: config.stages === 4 ? 'rgba(255,255,255,0.2)' : 'transparent',
                color: config.stages === 4 ? '#fff' : 'rgba(255, 255, 255, 0.4)',
                boxShadow: config.stages === 4 ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              4-Stage
            </button>
            <button
              onClick={() => setStages(5)}
              className="px-3.5 py-1.5 rounded-md transition-all duration-300"
              style={{
                background: config.stages === 5 ? 'rgba(255,255,255,0.2)' : 'transparent',
                color: config.stages === 5 ? '#fff' : 'rgba(255, 255, 255, 0.4)',
                boxShadow: config.stages === 5 ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              5-Stage
            </button>
          </div>
        </div>

        {/* Forwarding Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Forwarding</span>
          <button 
            onClick={toggleForwarding}
            className="flex items-center gap-2 group outline-none"
          >
            <div 
              className="w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out"
              style={{ 
                background: config.forwarding 
                  ? 'linear-gradient(135deg, #34d399, #6ee7b7)' 
                  : 'rgba(255,255,255,0.12)',
                boxShadow: config.forwarding ? '0 2px 8px rgba(52, 211, 153, 0.3)' : 'none'
              }}
            >
              <div 
                className="w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ease-in-out"
                style={{ 
                  background: 'white',
                  transform: config.forwarding ? 'translateX(20px)' : 'translateX(0)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }}
              />
            </div>
            <span 
              className="text-sm font-bold transition-colors"
              style={{ color: config.forwarding ? '#6ee7b7' : 'rgba(255, 255, 255, 0.4)' }}
            >
              {config.forwarding ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onRunAll}
          className="flex items-center gap-2 px-5 py-2 text-white rounded-lg font-bold text-sm transition-all active:scale-95"
          style={{ 
            background: isRunning 
              ? 'linear-gradient(135deg, #f43f5e, #fb7185)' // Reddish for pause
              : 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
            boxShadow: isRunning 
              ? '0 0 15px rgba(244, 63, 94, 0.4)' 
              : '0 2px 10px rgba(139, 92, 246, 0.35)',
          }}
        >
          {isRunning ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
          {isRunning ? 'Pause' : 'Run All'}
        </button>
        <button
          onClick={onStep}
          disabled={isDone}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10"
          style={{ 
            background: 'rgba(255,255,255,0.08)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          <SkipForward size={14} />
          Step
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 font-bold text-sm transition-all rounded-lg text-white/70 hover:text-white hover:bg-white/10 border border-white/20 hover:border-white/40"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
      
    </div>
  );
}
