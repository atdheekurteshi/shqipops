import { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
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

  const handleExplainLastCommand = async () => {
    if (history.length === 0) return;
    const lastItem = history[history.length - 1];
    
    setIsExplaining(true);
    setShowExplainModal(true);
    setExplanation(null);

    try {
      const res = await apiFetch('/api/ai/explain-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: lastItem.command,
          output: lastItem.output,
          language: lang
        })
      });
      const data = await res.json();
      setExplanation(data.explanation || 'No explanation generated.');
    } catch (err) {
      setExplanation('Failed to generate AI command explanation. Please try again.');
    } finally {
      setIsExplaining(false);
    }
  };

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new XTerm({
      theme: {
        background: '#09090b', // zinc-950
        foreground: '#a1a1aa', // zinc-400
        cursor: '#10b981', // emerald-500
        selectionBackground: '#10b98140',
      },
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 14,
      cursorBlink: true,
      disableStdin: false,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    
    const safeFit = () => {
      requestAnimationFrame(() => {
        try {
          if (!term.element) return;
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

    term.onData(async (e) => {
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

            term.write('\x1b[3mRunning...\x1b[0m');
            
            try {
              const res = await apiFetch('/api/terminal', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command, history })
              });
              const data = await res.json();
              
              // Erase "Running..."
              term.write('\x1b[2K\r');
              
              const output = data.output || '';
              // Replace newlines with \r\n for xterm
              const formattedOutput = output.replace(/\n/g, '\r\n');
              
              if (formattedOutput) {
                term.writeln(formattedOutput);
                if (onOutput) onOutput(formattedOutput);
              }
              
              setHistory(prev => [...prev, { command, output }]);
              if (onCommand) onCommand(command);
            } catch (err) {
              term.write('\x1b[2K\r');
              term.writeln('\x1b[31mError connecting to simulator.\x1b[0m');
            }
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
            currentLineRef.current += e;
            term.write(e);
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
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      term.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full bg-zinc-950 rounded-xl overflow-hidden border border-white/10 flex flex-col relative">
      {/* Terminal Header Bar */}
      <div className="bg-zinc-900/90 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 font-mono text-zinc-300">bash — student@shqipops:~</span>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleExplainLastCommand}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all font-medium text-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'sq' ? 'Spjego Komandën me AI' : 'Explain Command with AI'}</span>
          </button>
        )}
      </div>

      {/* Terminal Viewport */}
      <div className="flex-1 p-4 overflow-hidden">
        <div ref={terminalRef} className="w-full h-full" />
      </div>

      {/* AI Explanation Modal */}
      {showExplainModal && (
        <div className="absolute inset-0 z-20 bg-zinc-950/95 backdrop-blur-md p-6 flex flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>{lang === 'sq' ? 'Analiza AI e Komandës ShqipOps' : 'ShqipOps AI Command Analysis'}</span>
            </div>
            <button
              onClick={() => setShowExplainModal(false)}
              className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 text-sm text-zinc-300 space-y-4">
            {isExplaining ? (
              <div className="flex flex-col items-center justify-center py-12 text-zinc-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                <p className="text-xs font-mono">{lang === 'sq' ? 'Duke analizuar komandën dhe output-in...' : 'Analyzing command & terminal output...'}</p>
              </div>
            ) : (
              <div className="prose prose-invert prose-emerald max-w-none text-xs leading-relaxed">
                <ReactMarkdown>{explanation || ''}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
