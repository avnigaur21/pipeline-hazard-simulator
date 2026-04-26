import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Code2, AlertCircle } from 'lucide-react';
import { parseInstruction } from '../lib/simulator';

export default function InstructionInput({ instructions, setInstructions }) {
  const [newInst, setNewInst] = useState('');
  const [error, setError] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editValue, setEditValue] = useState('');
  const editInputRef = useRef(null);

  useEffect(() => {
    if (editingIndex !== null && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingIndex]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newInst.trim()) {
      setNewInst('ADD R1, R2, R3');
      setError('Type an instruction like ADD R1, R2, R3, then click Add again.');
      return;
    }
    
    if (instructions.length >= 10) {
      setError('Maximum 10 instructions allowed.');
      return;
    }
    
    const parsed = parseInstruction(newInst);
    if (!parsed) {
      setError('Invalid format. Try: ADD R1, R2, R3 or LW R1, 0(R2)');
      return;
    }
    
    setInstructions([...instructions, parsed.rawString]);
    setNewInst('');
    setError('');
  };

  const removeInst = (index) => {
    const updated = [...instructions];
    updated.splice(index, 1);
    setInstructions(updated);
    setError('');
    if (editingIndex === index) setEditingIndex(null);
  };

  const startEditing = (index, value) => {
    setEditingIndex(index);
    setEditValue(value);
    setError('');
  };

  const handleEditSubmit = (index) => {
    if (!editValue.trim()) {
      removeInst(index);
      setEditingIndex(null);
      return;
    }

    const parsed = parseInstruction(editValue);
    if (!parsed) {
      setError('Invalid edit. format: ADD R1, R2, R3');
      setEditingIndex(null);
      return;
    }

    const updated = [...instructions];
    updated[index] = parsed.rawString;
    setInstructions(updated);
    setEditingIndex(null);
    setError('');
  };

  return (
    <div 
      className="rounded-2xl overflow-hidden flex flex-col h-full max-h-[600px]"
      style={{ 
        background: 'var(--surface-1)', 
        border: '1px solid var(--border-default)',
        boxShadow: '0 2px 12px rgba(167, 139, 250, 0.06)'
      }}
    >
      <div 
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-2)' }}
      >
        <div className="flex items-center gap-2 font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
          <Code2 size={16} style={{ color: '#a78bfa' }} />
          <h2 className="font-bold tracking-tight">Instructions</h2>
        </div>
        <div className="text-[10px] font-black bg-slate-100 px-2 py-0.5 rounded text-slate-500 uppercase tracking-widest">
          {instructions.length} / 10
        </div>
      </div>
      
      <form onSubmit={handleAdd} className="p-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={newInst}
            disabled={instructions.length >= 10}
            onChange={(e) => {
              setNewInst(e.target.value);
              setError('');
            }}
            placeholder={instructions.length >= 10 ? "Limit reached" : "e.g. ADD R1, R2, R3"}
            className="flex-1 text-sm px-3 py-2 rounded-lg transition-colors disabled:opacity-50 font-mono"
            style={{ 
              background: 'var(--surface-3)', 
              border: '1px solid var(--border-default)',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
            onFocus={(e) => { e.target.style.borderColor = '#c4b5fd'; e.target.style.boxShadow = '0 0 0 3px rgba(196, 181, 253, 0.1)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--border-default)'; e.target.style.boxShadow = 'none'; }}
          />
          <button 
            type="submit"
            disabled={instructions.length >= 10}
            className="disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-1 transition-all shadow-sm active:scale-95"
            style={{ 
              background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', 
              color: '#fff',
            }}
          >
            <Plus size={16} strokeWidth={3} />
            Add
          </button>
        </div>
        {error && (
          <div 
            className="mt-2 text-[10px] font-black flex items-center gap-1.5 p-2 rounded-lg"
            style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fee2e2' }}
          >
            <AlertCircle size={12} />
            {error}
          </div>
        )}
        <div className="mt-4 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400">
          <span>Shortcuts:</span>
          {[
            { label: 'ADD', value: 'ADD R1, R2, R3', color: '#6366f1', bg: '#f5f3ff' },
            { label: 'SUB', value: 'SUB R4, R1, R5', color: '#8b5cf6', bg: '#f5f3ff' },
            { label: 'LW', value: 'LW R1, 0(R2)', color: '#0ea5e9', bg: '#f0f9ff' },
            { label: 'SW', value: 'SW R1, 0(R2)', color: '#d946ef', bg: '#fdf4ff' },
          ].map(({ label, value, color, bg }) => (
            <button 
              key={label}
              type="button" 
              onClick={() => setNewInst(value)}
              className="px-2 py-0.5 rounded transition-all hover:brightness-95 border border-transparent hover:border-slate-200"
              style={{ color, background: bg }}
            >
              {label}
            </button>
          ))}
        </div>
      </form>

      <div className="flex-1 overflow-y-auto p-2 bg-[#fdfdff]">
        {instructions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 opacity-40">
            <Code2 size={32} className="mb-2" />
            <p className="text-xs font-bold">No instructions added</p>
          </div>
        ) : (
          <ul className="space-y-1">
            {instructions.map((inst, idx) => (
              <li 
                key={idx}
                className="group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-[10px] font-black w-4 text-right select-none text-slate-300">
                    {idx + 1}
                  </span>
                  
                  {editingIndex === idx ? (
                    <input
                      ref={editInputRef}
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleEditSubmit(idx);
                        if (e.key === 'Escape') setEditingIndex(null);
                      }}
                      onBlur={() => handleEditSubmit(idx)}
                      className="flex-1 font-mono text-sm font-bold bg-white outline-none border-b-2 border-indigo-400 py-0.5"
                    />
                  ) : (
                    <span 
                      onClick={() => startEditing(idx, inst)}
                      className="font-mono text-sm font-bold text-slate-700 truncate cursor-text flex-1"
                      title="Click to edit"
                    >
                      {inst}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => removeInst(idx)}
                  className="transition-all flex-shrink-0 opacity-0 group-hover:opacity-100 ml-3 p-1.5 rounded-lg hover:bg-rose-50 text-slate-300 hover:text-rose-500"
                  aria-label="Remove instruction"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="p-3 bg-slate-50 text-[9px] font-bold text-slate-400 text-center uppercase tracking-tighter border-t border-slate-100">
        Tip: Click any instruction to edit in-place
      </div>
    </div>
  );
}
