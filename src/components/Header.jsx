import React from 'react';
import { Bot, KeyRound, RotateCcw, Sparkles, CheckCircle2, Radio } from 'lucide-react';

export default function Header({ hasApiKey, onOpenApiModal, onResetDemo, totalLeads }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 shadow-lg shadow-emerald-500/20">
            <Bot className="h-5 w-5 text-slate-950" strokeWidth={2.4} />
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                OmniFlow <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">AI</span>
              </h1>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex sm:items-center sm:gap-1">
                <Radio className="h-3 w-3 animate-pulse" />
                Autonomous Sales & Booking CRM
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Recepcionista & Vendedor IA Omnichannel • {totalLeads} leads sincronizados em tempo real
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenApiModal}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              hasApiKey
                ? 'border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 shadow-sm shadow-violet-500/10'
                : 'border-slate-700/90 bg-slate-900/90 text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300'
            }`}
            title="Configurar Google Gemini API Key opcional para IA generativa ao vivo"
          >
            {hasApiKey ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
                <span>Gemini Live Conectado</span>
              </>
            ) : (
              <>
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Conectar Gemini API</span>
                <span className="sm:hidden">Gemini API</span>
                <span className="hidden rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 md:inline">
                  <Sparkles className="mr-0.5 inline h-2.5 w-2.5" />
                  Motor Local Ativo
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-slate-600 hover:bg-slate-800 hover:text-white cursor-pointer"
            title="Restaurar dados iniciais da demonstração"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Resetar Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
