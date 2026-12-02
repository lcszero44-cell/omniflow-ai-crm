import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  CheckCheck,
  CalendarClock,
  Receipt,
  RefreshCw,
  Copy,
  Check,
  UserPlus,
  Zap,
  Clock,
  QrCode,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
} from 'lucide-react';
import { SERVICES, formatBRL } from '../data/initialData';

function renderFormattedText(text) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*.*?\*\*|~~.*?~~|_.*?_)/g);
    return (
      <React.Fragment key={lineIdx}>
        {tokens.map((token, tokIdx) => {
          if (token.startsWith('**') && token.endsWith('**')) {
            return (
              <strong key={tokIdx} className="font-semibold text-white">
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith('~~') && token.endsWith('~~')) {
            return (
              <span key={tokIdx} className="text-slate-400 line-through">
                {token.slice(2, -2)}
              </span>
            );
          }
          if (token.startsWith('_') && token.endsWith('_') && token.length > 2) {
            return (
              <em key={tokIdx} className="text-slate-300">
                {token.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={tokIdx}>{token}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export default function WhatsAppSimulator({
  leads,
  activeLead,
  messages,
  isTyping,
  onSelectLead,
  onCreateNewLead,
  onSendMessage,
  onSimulateAction,
  onConfirmPix,
}) {
  const [draft, setDraft] = useState('');
  const [showCatalog, setShowCatalog] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, activeLead?.id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isTyping) return;
    setDraft('');
    onSendMessage(text);
  };

  const handleCopyPix = (msgId, code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const latestAiMessage = [...messages].reverse().find((m) => m.sender === 'ai');

  return (
    <section className="flex h-[760px] flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/90 shadow-2xl shadow-black/40 lg:h-[calc(100vh-108px)] lg:min-h-[680px]">
      {/* WhatsApp Business Top Header */}
      <div className="border-b border-slate-800/90 bg-[#111b21] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${
                activeLead?.avatarBg || 'from-emerald-500 to-teal-600'
              } text-xs font-bold text-white shadow-md`}
            >
              {activeLead?.avatar || 'CL'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-sm font-bold text-white">{activeLead?.name}</h2>
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  WhatsApp Business
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">
                {activeLead?.phone} • <span className="text-emerald-400">Agente Clara online</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCreateNewLead}
            disabled={isTyping}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition-all hover:bg-emerald-500/20 disabled:opacity-50 cursor-pointer"
            title="Simular chegada de um novo cliente no WhatsApp"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Novo Lead</span>
          </button>
        </div>

        {/* Active Conversation Switcher */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {leads.map((l) => {
            const isSelected = l.id === activeLead?.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectLead(l.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    l.stage === 'concluido'
                      ? 'bg-emerald-400'
                      : l.stage === 'agendado'
                      ? 'bg-violet-400'
                      : l.stage === 'negociacao'
                      ? 'bg-amber-400'
                      : 'bg-sky-400'
                  }`}
                />
                <span>{l.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1-Click Recruiter Simulation Bar */}
      <div className="border-b border-slate-800/80 bg-slate-950/85 px-3.5 py-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <Zap className="h-3 w-3" />
            Simulação Rápida em 1 Clique (Modo Recrutador)
          </span>
          <button
            type="button"
            onClick={() => setShowCatalog((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-slate-200 cursor-pointer"
          >
            <ShoppingBag className="h-3 w-3" />
            Catálogo
            {showCatalog ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          <button
            type="button"
            disabled={isTyping}
            onClick={() => onSimulateAction('quote')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] font-semibold text-amber-200 transition-all hover:border-amber-400/60 hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            <Receipt className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">Simular pedido de orçamento</span>
          </button>

          <button
            type="button"
            disabled={isTyping}
            onClick={() => onSimulateAction('booking')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-2 text-[11px] font-semibold text-violet-200 transition-all hover:border-violet-400/60 hover:bg-violet-500/20 disabled:opacity-50 cursor-pointer"
          >
            <CalendarClock className="h-3.5 w-3.5 shrink-0 text-violet-400" />
            <span className="truncate">Simular agendamento de horário</span>
          </button>

          <button
            type="button"
            disabled={isTyping}
            onClick={() => onSimulateAction('reschedule')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-2 text-[11px] font-semibold text-cyan-200 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span className="truncate">Simular remarcação</span>
          </button>
        </div>

        {/* Service Catalog Quick Pills */}
        {showCatalog && (
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-slate-800/80 pt-2">
            {SERVICES.map((svc) => (
              <button
                key={svc.id}
                type="button"
                disabled={isTyping}
                onClick={() =>
                  onSendMessage(`Olá! Gostaria de um orçamento e detalhes sobre ${svc.name} (${formatBRL(svc.price)}).`)
                }
                className="group flex flex-col items-start rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-left transition-all hover:border-emerald-500/40 hover:bg-slate-800/90 disabled:opacity-50 cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-semibold text-slate-100 group-hover:text-emerald-300">
                    {svc.shortName}
                  </span>
                </div>
                <div className="mt-0.5 flex w-full items-center justify-between text-[10px]">
                  <span className="font-mono-code font-bold text-emerald-400">{formatBRL(svc.price)}</span>
                  <span className="text-slate-500">{svc.duration}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Messages Area */}
      <div className="wa-chat-bg flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
        <div className="mx-auto w-fit rounded-full border border-slate-700/70 bg-slate-900/85 px-3 py-1 text-[10px] font-medium text-slate-400 shadow-sm">
          🔒 Conversa conectada ao OmniFlow CRM • Atualização do Kanban em tempo real
        </div>

        {messages.map((msg) => {
          const isClient = msg.sender === 'client';
          return (
            <div
              key={msg.id}
              className={`animate-msg-in flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-md ${
                  isClient
                    ? 'rounded-tr-sm bg-[#005c4b] text-emerald-50'
                    : 'rounded-tl-sm border border-slate-700/70 bg-[#1f2c33] text-slate-100'
                }`}
              >
                {!isClient && (
                  <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Sparkles className="h-3 w-3" />
                      Clara • OmniFlow AI
                    </span>
                    {msg.latencyMs && (
                      <span className="flex items-center gap-0.5 font-mono-code text-slate-400">
                        <Clock className="h-2.5 w-2.5" />
                        {(msg.latencyMs / 1000).toFixed(2)}s
                        {msg.engine === 'gemini' ? ' • Gemini' : ''}
                      </span>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-wrap break-words">{renderFormattedText(msg.text)}</div>

                {/* Embedded Interactive Pix Card */}
                {msg.pixCard && (
                  <div className="mt-2.5 rounded-xl border border-emerald-500/35 bg-slate-950/90 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                        <QrCode className="h-4 w-4" />
                        Pix Copia e Cola
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          msg.pixCard.paid
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {msg.pixCard.paid ? 'Pago ✓' : 'Aguardando Pagamento'}
                      </span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between border-y border-slate-800 py-1.5 text-xs">
                      <span className="text-slate-400">
                        {msg.pixCard.serviceName} • {msg.pixCard.slotLabel}
                      </span>
                      <span className="font-mono-code text-sm font-bold text-white">
                        {formatBRL(msg.pixCard.amount)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5">
                      <code className="flex-1 truncate rounded-lg bg-slate-900 px-2 py-1.5 font-mono-code text-[10px] text-slate-400">
                        {msg.pixCard.code}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyPix(msg.id, msg.pixCard.code)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>

                    {!msg.pixCard.paid && (
                      <button
                        type="button"
                        disabled={isTyping}
                        onClick={() => onConfirmPix(activeLead.id)}
                        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition-all hover:brightness-110 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        Simular Pagamento Pix Confirmado
                      </button>
                    )}
                  </div>
                )}

                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>{msg.time}</span>
                  {isClient && <CheckCheck className="h-3.5 w-3.5 text-sky-400" />}
                </div>
              </div>

              {/* Autonomous CRM Action Telemetry Badge */}
              {!isClient && msg.crmNote && (
                <div className="mt-1 flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  <Zap className="h-2.5 w-2.5 shrink-0" />
                  <span>{msg.crmNote}</span>
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-700/70 bg-[#1f2c33] px-3.5 py-2.5 text-xs text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Clara analisando intenção & agenda</span>
              <span className="flex items-center gap-1 pl-1">
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Contextual Quick Replies */}
      {latestAiMessage?.quickReplies?.length > 0 && !isTyping && (
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-800/70 bg-[#111b21]/95 px-3 py-2">
          {latestAiMessage.quickReplies.map((qr, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSendMessage(qr)}
              className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200 transition-all hover:border-emerald-400/60 hover:bg-emerald-500/20 cursor-pointer"
            >
              {qr}
            </button>
          ))}
        </div>
      )}

      {/* Composer Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-800 bg-[#111b21] px-3 py-2.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isTyping}
          placeholder={`Digite como ${activeLead?.name?.split(' ')[0] || 'cliente'} (ex: "Quero agendar amanhã às 14:00")...`}
          className="flex-1 rounded-xl border border-slate-700/80 bg-[#202c33] px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none transition-all focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/15 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isTyping}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none cursor-pointer"
          aria-label="Enviar mensagem"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
