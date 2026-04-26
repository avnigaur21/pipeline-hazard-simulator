import { useState, useEffect, useMemo } from 'react';
import { Zap } from 'lucide-react';
import { simulatePipeline } from './lib/simulator';
import InstructionInput from './components/InstructionInput';
import Controls from './components/Controls';
import PipelineTable from './components/PipelineTable';
import HazardPanel from './components/HazardPanel';
export default function App() {
  const [instructions, setInstructions] = useState([
    'LW R1, 0(R2)',
    'ADD R3, R1, R4',
    'SUB R5, R3, R6',
    'SW R5, 0(R7)'
  ]);
  
  const [config, setConfig] = useState({
    stages: 4,
    forwarding: false
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [currentCycle, setCurrentCycle] = useState(0);

  const simulationResult = useMemo(
    () => simulatePipeline(instructions, config),
    [instructions, config]
  );

  const noFwdResult = useMemo(
    () => config.forwarding
      ? simulatePipeline(instructions, { ...config, forwarding: false })
      : null,
    [instructions, config]
  );

  const simulation = {
    ...simulationResult,
    currentCycle: Math.min(currentCycle, simulationResult.totalCycles),
  };

  const noFwdSimulation = noFwdResult
    ? {
      ...noFwdResult,
      currentCycle: Math.min(currentCycle, noFwdResult.totalCycles),
    }
    : null;

  const animationTotalCycles = Math.max(
    simulationResult.totalCycles,
    noFwdResult?.totalCycles ?? 0
  );

  // Auto-run logic
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setCurrentCycle(cycle => {
          if (cycle >= animationTotalCycles) {
            setIsRunning(false);
            return cycle;
          }
          return cycle + 1;
        });
      }, 600); // 600ms per step for readability
    }
    return () => clearInterval(interval);
  }, [animationTotalCycles, isRunning]);

  const handleRunAll = () => {
    if (currentCycle >= animationTotalCycles) {
      handleReset();
      setTimeout(() => setIsRunning(true), 50);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const handleStep = () => {
    setIsRunning(false);
    setCurrentCycle(cycle => Math.min(cycle + 1, animationTotalCycles));
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentCycle(0);
  };

  const updateInstructions = (updatedInstructions) => {
    setInstructions(updatedInstructions);
    handleReset();
  };

  return (
    <div className="min-h-screen font-sans flex flex-col isolate" style={{ background: 'var(--surface-0)', color: 'var(--text-primary)' }}>
      {/* Header */}
      <header 
        className="px-6 py-0 flex flex-col sticky top-0 z-50"
        style={{ 
          background: '#1e1b4b', // Solid color to prevent bleed-through
          backgroundImage: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)',
          boxShadow: '0 4px 24px rgba(30, 27, 75, 0.3)'
        }}
      >
        <div className="flex items-center justify-between py-3.5">
          <div>
            <h1 className="font-black text-lg leading-tight tracking-tight text-white">
              Pipeline Hazard Simulator
            </h1>
            <p className="text-[10px] font-semibold tracking-widest uppercase mt-0.5" style={{ color: 'rgba(196, 181, 253, 0.7)' }}>
              Cycle-Accurate &bull; Forwarding Engine
            </p>
          </div>
          
          <Controls 
            config={config} 
            setConfig={setConfig} 
            onRunAll={handleRunAll}
            onStep={handleStep}
            onReset={handleReset}
            isDone={currentCycle >= animationTotalCycles}
            isRunning={isRunning}
          />
        </div>
        {/* Accent stripe */}
        <div style={{ 
          height: '3px', 
          background: 'linear-gradient(90deg, #38bdf8, #34d399, #fbbf24, #c084fc, #f472b6)',
          borderRadius: '3px 3px 0 0',
          marginLeft: '-24px',
          marginRight: '-24px',
        }} />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] mx-auto w-full">
        <aside className="w-full lg:w-80 flex-shrink-0">
          <InstructionInput 
            instructions={instructions} 
            setInstructions={updateInstructions} 
          />
        </aside>

        <section className="flex-1 flex flex-col gap-6 min-w-0">
          <PipelineTable 
            simulation={simulation} 
            config={config}
            label={config.forwarding ? "With Forwarding" : null}
            variant="primary"
          />

          {noFwdSimulation && (
            <PipelineTable 
              simulation={noFwdSimulation} 
              config={{ ...config, forwarding: false }}
              label="Without Forwarding"
              variant="comparison"
              idPrefix="nofwd-"
            />
          )}

          <HazardPanel 
            hazards={simulation.hazards} 
            config={config} 
            instructions={instructions}
            currentCycle={simulation.currentCycle}
          />

          {/* Performance Comparison */}
          {noFwdSimulation && currentCycle >= animationTotalCycles && animationTotalCycles > 0 && (
            <div 
              className="rounded-2xl overflow-hidden"
              style={{ 
                background: '#ffffff', 
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04)',
                animation: 'slide-up 0.4s ease-out'
              }}
            >
              <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid #f1f5f9' }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Zap size={20} className="fill-current" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-slate-800 tracking-tight">Performance Analytics</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Architectural Efficiency</p>
                  </div>
                </div>
                <div className="text-[10px] font-black px-2 py-1 rounded bg-slate-100 text-slate-500 uppercase">
                  Comparative Analysis
                </div>
              </div>
              
              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                {/* Visual Dividers */}
                <div className="hidden md:block absolute left-1/3 top-8 bottom-8 w-px bg-slate-100" />
                <div className="hidden md:block absolute left-2/3 top-8 bottom-8 w-px bg-slate-100" />

                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-3">With Forwarding</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-slate-800">{simulation.totalCycles}</span>
                    <span className="text-sm font-bold text-slate-400">Cycles</span>
                  </div>
                  <div className="mt-3 w-12 h-1 bg-emerald-400 rounded-full" />
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-3">Stall Only</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-slate-800">{noFwdSimulation.totalCycles}</span>
                    <span className="text-sm font-bold text-slate-400">Cycles</span>
                  </div>
                  <div className="mt-3 w-12 h-1 bg-rose-400 rounded-full" />
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-3">Speedup Factor</span>
                  <div className="flex items-center gap-2">
                    <span className="text-5xl font-black italic tracking-tighter" style={{ 
                      background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}>
                      {(noFwdSimulation.totalCycles / simulation.totalCycles).toFixed(2)}
                    </span>
                    <span className="text-2xl font-black text-indigo-400">×</span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-indigo-400 uppercase">Efficiency Gain</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
      
      {/* Footer */}
      <footer 
        className="py-4 px-6 text-xs flex justify-between"
        style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)' }}
      >
        <span>Pipeline Hazard Simulator &mdash; Single-issue, in-order processor</span>
        <span className="flex gap-4">
          <span>RAW hazard detection</span>
          <span>Data forwarding</span>
          <span>{config.stages}-stage pipeline</span>
        </span>
      </footer>
    </div>
  );
}
