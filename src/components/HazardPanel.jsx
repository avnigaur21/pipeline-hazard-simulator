import { ShieldAlert, Zap, Clock } from 'lucide-react';

export default function HazardPanel({ hazards, config, instructions, currentCycle }) {
  const visibleHazards = hazards.filter(h => h.cycle <= currentCycle);

  if (visibleHazards.length === 0) {
    return null;
  }
  
  return (
    <div 
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ 
        background: '#ffffff', 
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
      }}
    >
      <div 
        className="px-6 py-6 flex items-center justify-between"
        style={{ 
          borderBottom: '1px solid #f1f5f9',
          background: 'linear-gradient(to right, #fcfdff, #f8fafc)'
        }}
      >
        <div className="flex items-center gap-5">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ 
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', 
              color: '#ffffff',
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)'
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight leading-none" style={{ color: '#1e293b', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              Hazard Analysis
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-[0.1em]">
                {visibleHazards.length} Events Logged
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Stalls</span>
            <span className="text-xl font-black text-slate-800">
              {visibleHazards.reduce((acc, h) => acc + h.stalls, 0)}
            </span>
          </div>
          <div style={{ width: '1px', height: '32px', background: '#e2e8f0' }} />
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Engine</span>
            <span className="text-sm font-bold text-slate-700">
              {config.forwarding ? 'Forwarding ON' : 'Stall-Only'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="p-4 flex flex-col gap-3 bg-[#fcfdfe] max-h-[450px] overflow-y-auto">
        {visibleHazards.map((hazard, idx) => {
          const instString = instructions[hazard.inst];
          const producerString = instructions[hazard.producer];
          const resolvedByForwarding = hazard.resolvedBy === 'Forwarding';
          
          return (
            <div 
              key={idx} 
              className="group flex flex-col gap-3 p-5 rounded-xl border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase"
                    style={{ 
                      background: resolvedByForwarding ? '#ecfdf5' : hazard.type === 'Load-Use' ? '#fff7ed' : '#fef2f2', 
                      color: resolvedByForwarding ? '#059669' : hazard.type === 'Load-Use' ? '#f97316' : '#ef4444',
                      border: `1px solid ${resolvedByForwarding ? '#a7f3d0' : hazard.type === 'Load-Use' ? '#fed7aa' : '#fee2e2'}`
                    }}
                  >
                    {resolvedByForwarding ? 'Forwarded RAW' : `${hazard.type} Hazard`}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock size={12} />
                    <span className="text-xs font-bold">Cycle {hazard.cycle}</span>
                  </div>
                </div>
                <div
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full border"
                  style={{
                    background: hazard.stalls > 0 ? '#fff7ed' : '#ecfdf5',
                    color: hazard.stalls > 0 ? '#ea580c' : '#059669',
                    borderColor: hazard.stalls > 0 ? '#fed7aa' : '#a7f3d0'
                  }}
                >
                  <Zap size={12} className="fill-current" />
                  <span className="text-[11px] font-bold">
                    {hazard.stalls > 0 ? `+${hazard.stalls} Cycle Stall` : '0 Stall - Forwarded'}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-4 py-3 border-y border-slate-50">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[11px] font-black text-slate-400">I{hazard.inst + 1}</span>
                  <code className="text-xs font-bold tracking-tight text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 font-mono">{instString}</code>
                </div>
                
                <div className="flex-1 flex items-center justify-center">
                  <div className="h-px flex-1 bg-slate-100" />
                  <div className="px-4 flex flex-col items-center">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Requires</span>
                    <span className="text-[11px] font-black text-indigo-600 bg-indigo-50/50 px-3 py-1 rounded-md border border-indigo-100 font-mono">{hazard.reg}</span>
                  </div>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Provided by</span>
                  <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[11px] font-black text-slate-400">I{hazard.producer + 1}</span>
                  <code className="text-xs font-bold tracking-tight text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 font-mono">{producerString}</code>
                </div>
              </div>
              
              <p className="text-xs leading-relaxed text-slate-500 font-medium italic">
                &ldquo;{hazard.reason}&rdquo;
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
