import { useEffect, useRef, useState, useMemo } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import {createModuleAiSlot,terminalReceipt,commandExplanationReceipt} from '../services/moduleAi';
import { apiFetch } from '../services/api';
import { Sparkles, X, Loader2, HelpCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '../contexts/LanguageContext';
import 'xterm/css/xterm.css';

interface TerminalProps {
  onCommand?: (command: string) => void;
  onOutput?: (output: string) => void;
}

export default function Terminal({ onCommand, onOutput }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [history, setHistory] = useState<{command: string, output: string}[]>([]);
  const currentLineRef = useRef('');
  const { lang } = useLanguage();

  // AI Explain state
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [showExplainModal, setShowExplainModal] = useState(false);

  const historyRef=useRef(history),langRef=useRef(lang),callbacks=useRef({onCommand,onOutput});
  historyRef.current=history;langRef.current=lang;callbacks.current={onCommand,onOutput};
  const commandBusy=useRef(false),commandEpoch=useRef(0),commandSlot=useRef<ReturnType<typeof createModuleAiSlot<string>>|null>(null);
  const [isRunning,setIsRunning]=useState(false),[commandError,setCommandError]=useState<string|null>(null),[explainError,setExplainError]=useState<string|null>(null);
  const explainSlot=useMemo(()=>createModuleAiSlot(apiFetch,()=>JSON.stringify([langRef.current,historyRef.current.at(-1),commandEpoch.current]),commandExplanationReceipt,{busy:setIsExplaining,error:setExplainError,result:setExplanation},'Command explanation was not confirmed. Retry explicitly; simulator output is not verified execution.'),[]);
  const closeExplanation=()=>{explainSlot.cancel();setIsExplaining(false);setShowExplainModal(false);};
  useEffect(()=>{explainSlot.cancel();setIsExplaining(false);setExplanation(null);setExplainError(null);return()=>explainSlot.cancel();},[explainSlot,history,lang,isRunning]);
  const handleExplainLastCommand=()=>{const last=historyRef.current.at(-1);if(!last||commandBusy.current)return;setShowExplainModal(true);return explainSlot.run('/api/ai/explain-command',{command:last.command,output:last.output,language:langRef.current});};
  const cancelCommand=()=>{commandEpoch.current++;commandSlot.current?.cancel();commandBusy.current=false;setIsRunning(false);setCommandError('Command cancelled. The server may already have processed it; retry explicitly.');xtermRef.current?.write('\r\nstudent@shqipops:~$ ');};

  useEffect(() => {
    if (!terminalRef.current) return;
    let active=true;
    let pendingCommand="";

    const term = new XTerm({
      theme: {
        background: '#09090b', // zinc-950
        foreground: '#a1a1aa', // zinc-400
        cursor: '#10b981', // emerald-500
        selectionBackground: '#10b98140',
      },
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: terminalRef.current.clientWidth < 480 ? 12 : 14,
      cursorBlink: true,
      disableStdin: false,
    });

    const slot=createModuleAiSlot(apiFetch,()=>active?'active':'closed',terminalReceipt,{
      busy:value=>{commandBusy.current=value;setIsRunning(value);},error:setCommandError,
      result:output=>{
        const formattedOutput=output.replace(/\n/g,'\r\n');
        if(formattedOutput){term.writeln(formattedOutput);callbacks.current.onOutput?.(formattedOutput);}
        const next=[...historyRef.current,{command:pendingCommand,output}].slice(-20);historyRef.current=next;setHistory(next);callbacks.current.onCommand?.(pendingCommand);
      },
    },'Terminal simulation was not confirmed. No output was added to your lab evidence. Retry the command explicitly.');
    commandSlot.current=slot;

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    
    const safeFit = () => {
      requestAnimationFrame(() => {
        try {
          if (!active || !term.element) return;
          const core = (term as any)._core;
          if (!core || !core._renderService || !core._renderService.dimensions) return;
          if (terminalRef.current && terminalRef.current.clientWidth > 0 && terminalRef.current.clientHeight > 0) {
            fitAddon.fit();
          }
        } catch (err) {
          console.warn('Terminal fit deferred:', err);
        }
      });
    };

    term.open(terminalRef.current);
    safeFit();

    // Minor delay to handle delayed layout
    const timer = setTimeout(safeFit, 100);

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln('\x1b[1;32mShqipOps Terminal Simulator\x1b[0m');
    term.writeln('Type a Linux command to begin.');
    term.write('\r\n\x1b[1;32mstudent@shqipops\x1b[0m:\x1b[1;34m~\x1b[0m$ ');

    const inputSubscription=term.onData(async (e) => {
      if(!active||commandBusy.current)return;
      switch (e) {
        case '\r': // Enter
          const command = currentLineRef.current.trim();
          term.write('\r\n');
          
          if (command) {
            if (command === 'clear') {
              term.clear();
              currentLineRef.current = '';
              term.write('\x1b[1;32mstudent@shqipops\x1b[0m:\x1b[1;34m~\x1b[0m$ ');
              return;
            }

            pendingCommand=command;currentLineRef.current='';const epoch=++commandEpoch.current;
            term.write('\x1b[3mRunning...\x1b[0m\r\n');
            await slot.run('/api/terminal',{command,history:historyRef.current.slice(-3).map(item=>({command:item.command.slice(0,4000),output:item.output.slice(-4096)}))});
            if(!active||epoch!==commandEpoch.current)return;

          }
          
          currentLineRef.current = '';
          term.write('\x1b[1;32mstudent@shqipops\x1b[0m:\x1b[1;34m~\x1b[0m$ ');
          break;
        case '\u007F': // Backspace
          if (currentLineRef.current.length > 0) {
            currentLineRef.current = currentLineRef.current.slice(0, -1);
            term.write('\b \b');
          }
          break;
        default: // Print all other characters
          if (e >= String.fromCharCode(0x20) && e <= String.fromCharCode(0x7E) || e >= '\u00a0') {
            const part=e.slice(0,Math.max(0,4000-currentLineRef.current.length));
            currentLineRef.current += part;
            term.write(part);
          }
      }
    });

    const handleResize = () => {
      safeFit();
    };

    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      safeFit();
    });
    if (terminalRef.current) {
      resizeObserver.observe(terminalRef.current);
    }

    return () => {
      active=false;commandEpoch.current++;slot.cancel();explainSlot.cancel();commandBusy.current=false;if(commandSlot.current===slot)commandSlot.current=null;inputSubscription.dispose();
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      // xterm 5.3 still runs a scheduled scroll refresh after dispose, which then throws because its renderer is gone.
      const viewport = (term as any)._core?.viewport;
      if (viewport) viewport.syncScrollArea = viewport._innerRefresh = () => {};
      term.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full bg-zinc-950 rounded-xl overflow-hidden border border-white/10 flex flex-col relative">
      {/* Terminal Header Bar */}
      <div className="bg-zinc-900/90 border-b border-white/10 px-4 py-1 sm:py-2 min-h-10 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 font-mono text-zinc-300 max-sm:hidden">bash — student@shqipops:~</span>
        </div>

        {history.length > 0 && (
          <button
            disabled={isExplaining||isRunning}
            onClick={handleExplainLastCommand}
            className="flex items-center gap-1.5 min-h-11 sm:min-h-0 px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all font-medium text-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'sq' ? 'Shpjego komandën me AI' : 'Explain Command with AI'}</span>
          </button>
        )}
      </div>

      <p className="px-4 pt-2 text-xs text-zinc-400">{lang === 'sq' ? 'Simulator me AI: rezultati është tekst i gjeneruar, komandat nuk ekzekutohen vërtet.' : 'AI terminal simulator · Output is generated text, not verified command execution.'}</p>
      {commandError&&<p role="alert" className="px-4 text-amber-300">{commandError}</p>}
      {isRunning&&<div role="status" className="px-4 text-zinc-300">Waiting for simulator confirmation… <button type="button" onClick={cancelCommand} className="underline min-h-11 px-3">Cancel command request</button></div>}
      {/* Terminal Viewport */}
      <div className="flex-1 min-h-0 p-3 sm:p-4 overflow-hidden">
        <div ref={terminalRef} className="w-full h-full" />
      </div>

      {/* AI Explanation Modal */}
      {showExplainModal && (
        <div role="dialog" aria-modal="true" aria-label="Command explanation" className="absolute inset-0 z-20 bg-zinc-950/95 backdrop-blur-md p-4 sm:p-6 flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>{lang === 'sq' ? 'Analiza AI e Komandës ShqipOps' : 'ShqipOps AI Command Analysis'}</span>
            </div>
            <button
              aria-label="Close command explanation" onClick={closeExplanation}
              className="text-zinc-400 hover:text-white flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {explainError&&<div role="alert" className="text-amber-300"><p>{explainError}</p><button type="button" onClick={handleExplainLastCommand} disabled={isExplaining||isRunning} className="underline min-h-11">Retry command explanation</button></div>}
          <div className="flex-1 text-sm text-zinc-300 space-y-4">
            {isExplaining ? (
              <div className="flex flex-col items-center justify-center py-12 text-zinc-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                <p className="text-xs font-mono">{lang === 'sq' ? 'Duke analizuar komandën dhe output-in...' : 'Analyzing command & terminal output...'}</p>
              </div>
            ) : (
              <div className="prose prose-invert prose-emerald max-w-none text-sm leading-relaxed">
                <ReactMarkdown>{explanation || ''}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
