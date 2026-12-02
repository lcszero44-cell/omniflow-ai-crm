import React, { useState, useEffect } from 'react';
import { X, KeyRound, Sparkles, ShieldCheck, Trash2, CheckCircle2, Cpu } from 'lucide-react';
import { GEMINI_LIVE_MODEL } from '../services/aiEngine';

export default function ApiKeyModal({ isOpen, onClose, apiKey, onSaveApiKey }) {
  const [inputKey, setInputKey] = useState(apiKey || '');

  useEffect(() => {
    setInputKey(apiKey || '');
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveApiKey(inputKey.trim());
    onClose();
  };

  const handleDisconnect = () => {
    setInputKey('');
    onSaveApiKey('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 border border-violet-500/30">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Motor de IA • Google Gemini API</h2>
              <p className="text-xs text-slate-400">Opcional — o app já funciona 100% sem chave</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs leading-relaxed text-slate-300">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-300">
              <Cpu className="h-3.5 w-3.5" />
              Experiência Zero Atrito Ativa
            </div>
            Sem API Key, o <strong>Motor Inteligente Local</strong> interpreta intenções em PT-BR, consulta
            disponibilidade da agenda, gera Pix e move os cards no Kanban em menos de 1 segundo. Conecte sua{' '}
            <strong>Google Gemini API Key</strong> para respostas generativas ao vivo usando{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[11px] text-violet-300">
              {GEMINI_LIVE_MODEL}
            </code>{' '}
            via SDK oficial <code className="font-mono-code text-[11px] text-slate-200">@google/genai</code> (evolução
            atual do legado <span className="text-slate-400">gemini-2.5-flash</span>).
          </div>

          <div>
            <label htmlFor="gemini-key-input" className="mb-1.5 block text-xs font-semibold text-slate-200">
              Google Gemini API Key
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="gemini-key-input"
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 font-mono-code text-xs text-white placeholder-slate-500 outline-none transition-all focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Armazenada apenas no seu navegador (<code className="font-mono-code">localStorage</code>). Nunca enviada a
              servidores de terceiros.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            {apiKey ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Desconectar Chave
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">Status: Modo Local Ativo</span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:brightness-110 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {inputKey.trim() ? 'Ativar Gemini Live' : 'Usar Motor Local'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
