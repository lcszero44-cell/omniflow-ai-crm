import React, { useState } from 'react';
import {
  TrendingUp,
  BadgeDollarSign,
  Timer,
  CalendarCheck2,
  Clock,
  QrCode,
  CheckCircle2,
  RefreshCw,
  Activity,
  Calendar,
  Kanban,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { KANBAN_COLUMNS, formatBRL } from '../data/initialData';

export default function ExecutiveDashboard({
  leads,
  slots,
  logs,
  responseLatencies,
  activeLeadId,
  highlightedLeadId,
  onSelectLead,
  onConfirmPix,
  onQuickBookSlot,
}) {
  const [bottomTab, setBottomTab] = useState('schedule'); // 'schedule' | 'logs'

  // Dynamic KPIs
  const totalPipeline = leads.reduce((sum, l) => sum + (l.value || 0), 0);
  const closedSales = leads
    .filter((l) => l.stage === 'concluido')
    .reduce((sum, l) => sum + (l.value || 0), 0);
  const closedCount = leads.filter((l) => l.stage === 'concluido').length;
  const conversionRate = leads.length > 0 ? Math.round((closedCount / leads.length) * 100) : 0;

  const avgLatencySec =
    responseLatencies.length > 0
      ? responseLatencies.reduce((a, b) => a + b, 0) / responseLatencies.length / 1000
      : 0.78;

  const bookedSlots = slots.filter((s) => s.status === 'confirmed' || s.status === 'reserved');
  const confirmedSlotsCount = bookedSlots.length;
  const occupancyPct = Math.round((confirmedSlotsCount / slots.length) * 100);

  const todaySlots = slots.filter((s) => s.day === 'Hoje');
  const tomorrowSlots = slots.filter((s) => s.day === 'Amanhã');

  return (
    <section className="flex flex-col gap-4">
      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {/* KPI 1: Pipeline Total */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-4 shadow-lg shadow-black/20 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Pipeline Total
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 font-mono-code text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {formatBRL(totalPipeline)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="font-semibold text-sky-400">{leads.length} oportunidades</span>
            <span>• ao vivo</span>
          </div>
        </div>

        {/* KPI 2: Vendas Fechadas */}
        <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-emerald-950/35 p-4 shadow-lg shadow-black/20 transition-all hover:border-emerald-500/45">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
              Vendas Fechadas
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <BadgeDollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 font-mono-code text-xl font-extrabold tracking-tight text-emerald-300 sm:text-2xl">
            {formatBRL(closedSales)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" />
              {conversionRate}% conversão
            </span>
            <span>• {closedCount} Pix pago(s)</span>
          </div>
        </div>

        {/* KPI 3: Tempo Médio de Resposta */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-4 shadow-lg shadow-black/20 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tempo Médio Resp.
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <Timer className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-code text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {avgLatencySec.toFixed(2)}s
            </span>
            <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              &lt; 1.5s
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">SLA autônomo 24/7 sem fila</div>
        </div>

        {/* KPI 4: Agendamentos Confirmados */}
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-4 shadow-lg shadow-black/20 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Agendamentos
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-code text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {confirmedSlotsCount}
            </span>
            <span className="text-xs font-medium text-slate-400">/ {slots.length} slots</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
            <span className="font-mono-code text-[10px] font-semibold text-violet-300">{occupancyPct}%</span>
          </div>
        </div>
      </div>

      {/* Live Commercial Kanban Board */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/85 p-4 shadow-xl shadow-black/30">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Kanban className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">Quadro Kanban Comercial Ao Vivo</h2>
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              Sincronização Automática por IA
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Clique em um card para abrir a conversa no simulador
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">
          {KANBAN_COLUMNS.map((col) => {
            const colLeads = leads.filter((l) => l.stage === col.id);
            const colValue = colLeads.reduce((sum, l) => sum + (l.value || 0), 0);

            return (
              <div
                key={col.id}
                className={`flex min-h-[250px] flex-col rounded-xl border border-slate-800/90 border-t-2 ${col.headerBorder} bg-slate-950/75 p-2.5`}
              >
                {/* Column Header */}
                <div className="mb-2.5 flex items-center justify-between gap-1 px-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${col.dotClass}`} />
                    <h3 className="truncate text-xs font-bold text-slate-100">{col.title}</h3>
                    <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-slate-300">
                      {colLeads.length}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono-code text-[11px] font-semibold text-slate-400">
                    {formatBRL(colValue)}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex flex-1 flex-col gap-2">
                  {colLeads.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-800/90 p-4 text-center text-[11px] text-slate-500">
                      Nenhum lead nesta etapa
                    </div>
                  ) : (
                    colLeads.map((lead) => {
                      const isActive = lead.id === activeLeadId;
                      const isHighlighted = lead.id === highlightedLeadId;

                      return (
                        <div
                          key={lead.id}
                          onClick={() => onSelectLead(lead.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') onSelectLead(lead.id);
                          }}
                          className={`group relative rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            isHighlighted ? 'animate-card-highlight' : ''
                          } ${
                            isActive
                              ? 'border-emerald-500/70 bg-slate-900 shadow-lg shadow-emerald-500/10'
                              : 'border-slate-800 bg-slate-900/80 hover:border-slate-600 hover:bg-slate-900'
                          }`}
                        >
                          {/* Top row: Avatar + Name + Value */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${lead.avatarBg} text-[10px] font-bold text-white`}
                              >
                                {lead.avatar}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1">
                                  <p className="truncate text-xs font-bold text-white">{lead.name}</p>
                                  {isActive && (
                                    <span
                                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                                      title="Conversa ativa no simulador"
                                    />
                                  )}
                                </div>
                                <p className="truncate text-[10px] text-slate-400">{lead.serviceName}</p>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono-code text-xs font-extrabold text-emerald-400">
                              {formatBRL(lead.value)}
                            </span>
                          </div>

                          {/* Badges row */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${col.badgeClass}`}
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              {lead.intentTag}
                            </span>

                            {lead.slotLabel && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-200">
                                <Clock className="h-2.5 w-2.5 text-cyan-400" />
                                {lead.slotLabel}
                              </span>
                            )}

                            {lead.rescheduled && (
                              <span className="inline-flex items-center gap-0.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                                <RefreshCw className="h-2.5 w-2.5" />
                                Remarcado
                              </span>
                            )}
                          </div>

                          {/* Pix status & instant confirm shortcut */}
                          {lead.stage === 'agendado' && lead.pixStatus === 'pending' && (
                            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-800 pt-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-300">
                                <QrCode className="h-3 w-3" />
                                Pix pendente
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onConfirmPix(lead.id);
                                }}
                                className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 transition-colors hover:bg-emerald-500 hover:text-slate-950 cursor-pointer"
                              >
                                Confirmar Pix
                              </button>
                            </div>
                          )}

                          {lead.stage === 'concluido' && (
                            <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-1.5 text-[10px] text-emerald-400">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <CheckCircle2 className="h-3 w-3" />
                                Pix confirmado
                              </span>
                              <span className="text-slate-500">{lead.updatedAt}</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Live Panel: Real-Time Schedule & Autonomous AI Audit Log */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/85 p-4 shadow-xl shadow-black/30">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setBottomTab('schedule')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                bottomTab === 'schedule'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 text-emerald-400" />
              Agenda em Tempo Real
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('logs')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                bottomTab === 'logs'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="h-3.5 w-3.5 text-cyan-400" />
              Telemetria da IA ({logs.length})
            </button>
          </div>

          {bottomTab === 'schedule' && (
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-600" /> Livre (clique p/ agendar)
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-400" /> Reservado (Pix)
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Confirmado
              </span>
            </div>
          )}
        </div>

        {bottomTab === 'schedule' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { label: 'Hoje', items: todaySlots },
              { label: 'Amanhã', items: tomorrowSlots },
            ].map((group) => (
              <div key={group.label} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{group.label}</span>
                  <span className="text-[11px] text-slate-400">
                    {group.items.filter((i) => i.status === 'available').length} livres
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {group.items.map((slot) => {
                    const isAvail = slot.status === 'available';
                    const isReserved = slot.status === 'reserved';
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          if (isAvail) {
                            onQuickBookSlot(slot);
                          } else if (slot.leadId) {
                            onSelectLead(slot.leadId);
                          }
                        }}
                        className={`flex flex-col items-start rounded-lg border p-2 text-left transition-all cursor-pointer ${
                          isAvail
                            ? 'border-dashed border-slate-700 bg-slate-900/50 hover:border-emerald-500/60 hover:bg-emerald-500/10'
                            : isReserved
                            ? 'border-violet-500/40 bg-violet-500/10 hover:border-violet-400'
                            : 'border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-400'
                        }`}
                        title={
                          isAvail
                            ? `Clique para pedir à IA para agendar ${slot.day} às ${slot.time}`
                            : `${slot.leadName} — ${slot.serviceName}`
                        }
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-mono-code text-xs font-bold text-white">{slot.time}</span>
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isAvail ? 'bg-slate-600' : isReserved ? 'bg-violet-400' : 'bg-emerald-400'
                            }`}
                          />
                        </div>
                        <span
                          className={`mt-1 w-full truncate text-[10px] font-medium ${
                            isAvail ? 'text-slate-400' : isReserved ? 'text-violet-200' : 'text-emerald-200'
                          }`}
                        >
                          {isAvail ? 'Livre' : slot.leadName?.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2.5 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs"
              >
                <span className="shrink-0 font-mono-code text-[11px] text-slate-500">{log.time}</span>
                <span
                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                    log.type === 'sale'
                      ? 'bg-emerald-400'
                      : log.type === 'booking'
                      ? 'bg-violet-400'
                      : log.type === 'reschedule'
                      ? 'bg-cyan-400'
                      : log.type === 'quote'
                      ? 'bg-amber-400'
                      : 'bg-sky-400'
                  }`}
                />
                <span className="text-slate-200">{log.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
