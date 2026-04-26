import { useRef, useState, useEffect } from 'react';
import { LayoutGrid, GitCompareArrows } from 'lucide-react';

export default function PipelineTable({ simulation, config, label = null, variant = 'primary', idPrefix = '' }) {
  const { executionLog, currentCycle, totalCycles, hazards, forwardingPaths = [] } = simulation;
  
  const displayCycles = Math.max(10, totalCycles);
  const cycleCols = Array.from({ length: displayCycles }, (_, i) => i + 1);

  const wrapperRef = useRef(null);
  const [arrows, setArrows] = useState([]);

  useEffect(() => {
    if (!wrapperRef.current || !forwardingPaths || forwardingPaths.length === 0) {
      setArrows([]);
      return;
    }
    
    const timeout = setTimeout(() => {
      if (!wrapperRef.current) return;
      const wrapperRect = wrapperRef.current.getBoundingClientRect();
      const newArrows = [];
      
      forwardingPaths.forEach(path => {
        if (path.toCol > currentCycle) return;
        
        const fromEl = document.getElementById(`${idPrefix}cell-${path.fromRow}-${path.fromCol}`);
        const toEl = document.getElementById(`${idPrefix}cell-${path.toRow}-${path.toCol}`);
        
        if (fromEl && toEl) {
          const fromStageEl = fromEl.firstElementChild;
          const toStageEl = toEl.firstElementChild;
          
          if (!fromStageEl || !toStageEl) return;
          
          const fR = fromStageEl.getBoundingClientRect();
          const tR = toStageEl.getBoundingClientRect();
          
          const startX = fR.right - wrapperRect.left;
          const startY = fR.top + fR.height / 2 - wrapperRect.top;
          const endX = tR.left - wrapperRect.left - 4;
          const endY = tR.top + tR.height / 2 - wrapperRect.top;
          
          newArrows.push({ startX, startY, endX, endY, type: path.type, id: `${idPrefix}${path.fromRow}-${path.toRow}-${path.toCol}` });
        }
      });
      
      setArrows(newArrows);
    }, 50);
    
    return () => clearTimeout(timeout);
  }, [forwardingPaths, currentCycle, executionLog, idPrefix]);

  const getStageStyle = (stage) => {
    const base = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '56px',
      padding: '4px 0',
      borderRadius: '8px',
      fontSize: '11px',
      fontWeight: '700',
      letterSpacing: '0.03em',
    };
    
    switch(stage) {
      case 'IF': return { ...base, background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd' };
      case 'ID': return { ...base, background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' };
      case 'EX': return { ...base, background: '#fef9c3', color: '#a16207', border: '1px solid #fde68a' };
      case 'MEM': return { ...base, background: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff' };
      case 'WB': return { ...base, background: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe' };
      case 'MEM/WB': return { ...base, background: '#ede9fe', color: '#6d28d9', border: '1px solid #ddd6fe' };
      case 'STALL': return { ...base, background: '#ffe4e6', color: '#e11d48', border: '1px solid #fecdd3', letterSpacing: '0.08em', fontSize: '10px' };
      default: return { ...base, background: 'transparent', border: '1px solid transparent' };
    }
  };

  const isComparison = variant === 'comparison';
  const isActive = (c) => c === currentCycle && currentCycle > 0;

  const arrowColor = isComparison ? '#94a3b8' : '#000000';
  const arrowMarkerId = `${idPrefix}arrowhead`;

  return (
    <div 
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ 
        background: 'var(--surface-1)', 
        border: '1px solid var(--border-default)',
        boxShadow: '0 2px 12px rgba(167, 139, 250, 0.06)',
        animation: isComparison ? 'slide-up 0.3s ease-out' : 'none'
      }}
    >
      <div 
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="p-2 rounded-lg"
            style={{ 
              background: isComparison ? '#f1f5f9' : '#f8fafc',
              color: isComparison ? '#94a3b8' : '#0f172a'
            }}
          >
            {isComparison ? <GitCompareArrows size={20} /> : <LayoutGrid size={20} />}
          </div>
          <div>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              {label || 'Pipeline Execution'}
            </h2>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {hazards.length} hazards detected
              {isComparison && <span style={{ color: '#e11d48' }}> • No forwarding baseline</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {currentCycle > 0 && (
            <div 
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ 
                background: isComparison ? '#f1f5f9' : '#f8fafc',
                color: isComparison ? '#94a3b8' : '#0f172a'
              }}
            >
              <span className="relative flex h-2 w-2">
                <span 
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ background: isComparison ? '#94a3b8' : '#0f172a' }}
                />
                <span 
                  className="relative inline-flex rounded-full h-2 w-2"
                  style={{ background: isComparison ? '#94a3b8' : '#0f172a' }}
                />
              </span>
              Cycle {currentCycle} / {totalCycles}
            </div>
          )}
          <div 
            className="px-3 py-1 rounded-full text-xs font-bold"
            style={{ 
              background: isComparison ? '#ffe4e6' : '#ecfdf5',
              color: isComparison ? '#e11d48' : '#10b981'
            }}
          >
            {totalCycles} cycles total
          </div>
        </div>
      </div>

      <div className="overflow-x-auto relative">
        <div ref={wrapperRef} className="relative inline-block min-w-full">
          {arrows.length > 0 && (
            <svg className="absolute inset-0 pointer-events-none z-20 w-full h-full" style={{ minHeight: '100%' }}>
              <defs>
                <marker id={arrowMarkerId} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" fill={arrowColor} />
                </marker>
              </defs>
              {arrows.map(a => {
                const stepX = a.startX + 15;
                const pathD = `M ${a.startX} ${a.startY} L ${stepX} ${a.startY} L ${stepX} ${a.endY} L ${a.endX} ${a.endY}`;
                
                return (
                  <path 
                    key={a.id}
                    d={pathD}
                    fill="none"
                    stroke={arrowColor}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    markerEnd={`url(#${arrowMarkerId})`}
                    className="animate-[dash_0.3s_ease-out_forwards]"
                    strokeDasharray="200"
                    strokeDashoffset="200"
                    opacity="0.8"
                  />
                );
              })}
            </svg>
          )}
          <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr>
              <th 
                className="sticky left-0 z-10 py-3 px-4 w-48 text-[10px] font-bold uppercase tracking-wider"
                style={{ 
                  background: 'var(--surface-2)', 
                  color: 'var(--text-muted)',
                  borderBottom: '1px solid var(--border-subtle)',
                  borderRight: '2px solid var(--border-subtle)',
                  boxShadow: '4px 0 8px rgba(0,0,0,0.02)'
                }}
              >
                Instruction
              </th>
              {cycleCols.map(c => (
                <th 
                  key={c} 
                  className="py-3 px-2 text-center text-xs font-semibold w-16 transition-colors"
                  style={{ 
                    borderBottom: '1px solid var(--border-subtle)',
                    background: isActive(c) ? '#ede9fe' : 'transparent',
                    color: isActive(c) ? '#7c3aed' : 'var(--text-muted)'
                  }}
                >
                  C{c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {executionLog.length === 0 ? (
              <tr>
                <td colSpan={cycleCols.length + 1} className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No execution data. Add instructions and hit Run.
                </td>
              </tr>
            ) : (
              executionLog.map((log, idx) => {
                const instHazards = hazards.filter(h => h.inst === idx);
                const hasHazards = instHazards.length > 0;
                const stallCount = instHazards.reduce((sum, hazard) => sum + hazard.stalls, 0);
                
                return (
                  <tr 
                    key={log.id} 
                    className="group transition-colors hover:bg-[#faf8ff]"
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td 
                      className="sticky left-0 z-10 py-3 px-4 group-hover:bg-[#faf8ff] transition-colors"
                      style={{ 
                        background: 'var(--surface-1)',
                        borderRight: '2px solid var(--border-subtle)',
                        boxShadow: '4px 0 8px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span 
                          className="font-mono text-xs font-medium whitespace-nowrap"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {log.instruction}
                        </span>
                        {hasHazards && (
                          <span 
                            className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                            style={{
                              background: stallCount > 0 ? '#ffe4e6' : '#ecfdf5',
                              color: stallCount > 0 ? '#e11d48' : '#059669',
                              border: `1px solid ${stallCount > 0 ? '#fecdd3' : '#a7f3d0'}`
                            }}
                          >
                            {stallCount > 0 ? `RAW +${stallCount}` : 'RAW FWD'}
                          </span>
                        )}
                      </div>
                    </td>
                    
                    {cycleCols.map(c => {
                      const stage = log.stages[c - 1];
                      const isVisible = c <= currentCycle;
                      const displayStage = isVisible ? stage : null;
                      
                      return (
                        <td 
                          key={c} 
                          id={`${idPrefix}cell-${idx}-${c}`}
                          className="py-2 px-1 text-center transition-colors relative"
                          style={{ background: isActive(c) ? 'rgba(237, 233, 254, 0.4)' : 'transparent' }}
                        >
                          {displayStage && (
                            <div
                              title={`I${idx + 1} ${log.instruction}: ${displayStage} at cycle ${c}`}
                              style={getStageStyle(displayStage)}
                            >
                              {displayStage}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>
      
      {/* Legend */}
      <div 
        className="px-5 py-3 flex items-center gap-4"
        style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-2)' }}
      >
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Legend</span>
        <div className="flex gap-2">
          {['IF', 'ID', 'EX', 'MEM', 'WB', 'STALL'].map(s => {
            if (config.stages === 4 && s === 'WB') return null;
            
            return (
              <div key={s} style={{
                ...getStageStyle(s),
                width: 'auto',
                padding: '2px 8px',
                fontSize: '10px',
              }}>
                {s}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
