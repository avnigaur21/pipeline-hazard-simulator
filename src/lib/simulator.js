export function parseInstruction(rawString) {
  const clean = rawString.trim().toUpperCase();
  
  // Extract all tokens like ADD, R1, 0, R2
  const tokens = clean.split(/[\s,()]+/); 
  if (tokens.length === 0) return null;
  const op = tokens[0];
  
  if (op === 'ADD' || op === 'SUB') {
    const regs = tokens.filter((t, i) => i > 0 && t.match(/^[$A-Z][A-Z0-9]*$/i));
    if (regs.length >= 3) {
      return {
        op,
        dest: regs[0].toUpperCase(),
        srcs: [regs[1].toUpperCase(), regs[2].toUpperCase()],
        rawString: `${op} ${regs[0]}, ${regs[1]}, ${regs[2]}`
      };
    }
  } else if (op === 'LW' || op === 'SW') {
    const regs = tokens.filter((t, i) => i > 0 && t.match(/^[$A-Z][A-Z0-9]*$/i));
    const nums = tokens.filter(t => t.match(/^-?\d+$/));
    const offset = nums.length > 0 ? nums[0] : "0";
    if (regs.length >= 2) {
      if (op === 'LW') {
        return {
          op,
          dest: regs[0].toUpperCase(),
          srcs: [regs[1].toUpperCase()],
          rawString: `${op} ${regs[0]}, ${offset}(${regs[1]})`
        };
      } else {
        return {
          op,
          dest: null,
          srcs: [regs[0].toUpperCase(), regs[1].toUpperCase()],
          rawString: `${op} ${regs[0]}, ${offset}(${regs[1]})`
        };
      }
    }
  }
  
  return null; // Invalid
}

const ZERO_REGISTERS = new Set(['$ZERO', 'ZERO', 'R0', '$0']);

function isZeroRegister(register) {
  return ZERO_REGISTERS.has(register);
}

function getLatestProducer(parsed, consumerIndex, register) {
  if (!register || isZeroRegister(register)) return -1;

  for (let i = consumerIndex - 1; i >= 0; i--) {
    if (parsed[i].dest === register) {
      return i;
    }
  }

  return -1;
}

export function simulatePipeline(instructionsStrings, config) {
  const { stages, forwarding } = config; // stages: 4 or 5
  
  const parsed = instructionsStrings.map(str => parseInstruction(str)).filter(Boolean);
  if (parsed.length === 0) return { executionLog: [], hazards: [], totalCycles: 0 };

  const timelines = parsed.map(() => []);
  const hazards = [];
  const hazardsRecorded = new Set();
  const forwardingPaths = [];
  
  // Store entry cycles for each instruction: [{ IF, ID, EX, MEM, WB }]
  const entryCycles = [];
  
  let maxCycleUsed = 0;

  for (let j = 0; j < parsed.length; j++) {
    const inst = parsed[j];
    const cycles = { IF: 0, ID: 0, EX: 0, MEM: 0, WB: 0 };
    
    if (j === 0) {
      cycles.IF = 1;
    } else {
      const previousInstruction = entryCycles[j - 1];
      cycles.IF = stages === 5
        ? Math.max(previousInstruction.IF + 1, previousInstruction.ID)
        : previousInstruction.IF + 1;
    }
    
    if (j === 0) {
      cycles.ID = 2;
    } else {
      cycles.ID = Math.max(cycles.IF + 1, entryCycles[j - 1].ID + 1);
    }
    
    let minExCycle = cycles.ID + 1;

    for (const src of inst.srcs) {
      const producerIdx = getLatestProducer(parsed, j, src);
      
      if (producerIdx !== -1) {
        const producerInst = parsed[producerIdx];
        const producerCycles = entryCycles[producerIdx];
        
        let requiredIdCycle = cycles.ID;
        let requiredExCycle = minExCycle;
        let reason;
        let type = 'RAW';
        
        if (!forwarding) {
          requiredIdCycle = (stages === 5 ? producerCycles.WB : producerCycles.MEM) + 1;
          reason = `Reads ${src} written by I${producerIdx + 1}. With no forwarding, ID waits until after ${stages === 5 ? 'WB' : 'MEM'}.`;
        } else {
          if (producerInst.op === 'LW') {
            type = 'Load-Use';
            requiredExCycle = producerCycles.MEM + 1;

            if (stages === 5) {
              requiredIdCycle = producerCycles.MEM;
              reason = `Reads ${src} loaded by I${producerIdx + 1}. ID is delayed so EX starts after MEM.`;
            } else {
              reason = `Reads ${src} loaded by I${producerIdx + 1}. ID can occur, but EX stalls until after MEM.`;
            }
          } else {
            requiredExCycle = producerCycles.EX + 1;
            reason = `Reads ${src} from I${producerIdx + 1}. ALU result is forwarded to EX.`;
          }
        }
        
        const nextIdCycle = Math.max(cycles.ID, requiredIdCycle);
        const nextExCycle = Math.max(minExCycle, requiredExCycle);
        const idStalls = Math.max(0, nextIdCycle - cycles.ID);
        const exStalls = Math.max(0, nextExCycle - Math.max(nextIdCycle + 1, minExCycle));

        const stalls = idStalls + exStalls;
        const hazardKey = `${j}-${producerIdx}-${src}`;
        if (!hazardsRecorded.has(hazardKey)) {
          hazards.push({
            cycle: cycles.ID,
            inst: j,
            type,
            reg: src,
            producer: producerIdx,
            stalls,
            resolvedBy: forwarding && stalls === 0 ? 'Forwarding' : 'Stall',
            reason
          });
          hazardsRecorded.add(hazardKey);
        }

        cycles.ID = nextIdCycle;
        minExCycle = Math.max(nextExCycle, cycles.ID + 1);
      }
    }
    
    if (j === 0) {
      cycles.EX = minExCycle;
    } else {
      cycles.EX = Math.max(minExCycle, entryCycles[j - 1].EX + 1);
    }

    if (forwarding) {
      for (const src of inst.srcs) {
        const producerIdx = getLatestProducer(parsed, j, src);
        if (producerIdx !== -1) {
          const pCycles = entryCycles[producerIdx];
          if (pCycles.EX === cycles.EX - 1) {
            forwardingPaths.push({
              fromRow: producerIdx,
              fromCol: pCycles.EX,
              toRow: j,
              toCol: cycles.EX,
              type: 'EX-EX'
            });
          } else if (pCycles.MEM === cycles.EX - 1) {
            forwardingPaths.push({
              fromRow: producerIdx,
              fromCol: pCycles.MEM,
              toRow: j,
              toCol: cycles.EX,
              type: 'MEM-EX'
            });
          }
        }
      }
    }

    cycles.MEM = cycles.EX + 1;
    cycles.WB = cycles.MEM + 1;
    
    entryCycles.push(cycles);
    maxCycleUsed = Math.max(maxCycleUsed, stages === 5 ? cycles.WB : cycles.MEM);
  }
  
  // Format execution log for grid display
  const executionLog = timelines.map((timeline, index) => {
    const cycles = entryCycles[index];
    const maxC = maxCycleUsed;
    
    for (let c = 1; c <= maxC; c++) {
      timeline[c] = null;
    }
    
    timeline[cycles.IF] = 'IF';

    for (let c = cycles.IF + 1; c < cycles.ID; c++) {
      timeline[c] = 'STALL';
    }

    timeline[cycles.ID] = 'ID';

    for (let c = cycles.ID + 1; c < cycles.EX; c++) {
      timeline[c] = 'STALL';
    }
    
    for (let c = cycles.EX; c < cycles.MEM; c++) {
      timeline[c] = 'EX';
    }
    
    if (stages === 5) {
      for (let c = cycles.MEM; c < cycles.WB; c++) {
        timeline[c] = 'MEM';
      }
      timeline[cycles.WB] = 'WB';
    } else {
      timeline[cycles.MEM] = 'MEM';
    }
    
    const stagesArr = [];
    for (let c = 1; c <= maxC; c++) {
      stagesArr.push(timeline[c]);
    }
    
    return {
      id: index + 1,
      instruction: parsed[index].rawString,
      stages: stagesArr
    };
  });
  
  return { executionLog, hazards, forwardingPaths, totalCycles: maxCycleUsed };
}
