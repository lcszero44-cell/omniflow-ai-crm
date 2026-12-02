import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import Header from './components/Header';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import ApiKeyModal from './components/ApiKeyModal';
import {
  STORAGE_KEY,
  API_KEY_STORAGE,
  createInitialState,
  formatTimeNow,
} from './data/initialData';
import { processAgentTurn } from './services/aiEngine';

const DEMO_PROSPECTS = [
  { name: 'Lucas Ferreira', phone: '+55 11 99312-8840', avatar: 'LF', avatarBg: 'from-cyan-500 to-blue-600' },
  { name: 'Beatriz Nogueira', phone: '+55 11 98744-2109', avatar: 'BN', avatarBg: 'from-fuchsia-500 to-purple-600' },
  { name: 'Thiago Santana', phone: '+55 21 97431-6655', avatar: 'TS', avatarBg: 'from-amber-500 to-rose-600' },
  { name: 'Juliana Prado', phone: '+55 11 98119-0042', avatar: 'JP', avatarBg: 'from-emerald-500 to-cyan-600' },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed?.leads?.length || !parsed?.slots?.length) return createInitialState();
    return { ...parsed, highlightedLeadId: null };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState(loadSavedState);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState(null);
  const prospectCounter = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Persist CRM state in localStorage
  useEffect(() => {
    try {
      const { highlightedLeadId: _omit, ...persistable } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3400);
  }, []);

  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey);
    if (newKey) {
      localStorage.setItem(API_KEY_STORAGE, newKey);
      showToast('Gemini Live conectado com sucesso!');
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
      showToast('Motor Inteligente Local reativado.');
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialState();
    setState(fresh);
    setIsTyping(false);
    showToast('Demo restaurada para o estado inicial.');
  };

  const triggerHighlight = useCallback((leadId) => {
    setState((prev) => ({ ...prev, highlightedLeadId: leadId }));
    setTimeout(() => {
      setState((prev) =>
        prev.highlightedLeadId === leadId ? { ...prev, highlightedLeadId: null } : prev
      );
    }, 1900);
  }, []);

  const sendMessageForLead = useCallback(
    async (leadId, text) => {
      if (!text?.trim() || isTyping) return;
      const snapshot = stateRef.current;
      const targetLead = snapshot.leads.find((l) => l.id === leadId);
      if (!targetLead) return;

      const timeNow = formatTimeNow();
      const clientMsg = {
        id: `msg-${Date.now()}-client`,
        sender: 'client',
        text: text.trim(),
        time: timeNow,
      };

      // Append client message immediately
      setState((prev) => ({
        ...prev,
        activeLeadId: leadId,
        messagesByLead: {
          ...prev.messagesByLead,
          [leadId]: [...(prev.messagesByLead[leadId] || []), clientMsg],
        },
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, lastMessage: text.trim(), updatedAt: 'Agora' } : l
        ),
      }));

      setIsTyping(true);

      const history = [...(snapshot.messagesByLead[leadId] || []), clientMsg];
      const result = await processAgentTurn({
        userText: text.trim(),
        lead: targetLead,
        slots: snapshot.slots,
        history,
        apiKey,
      });

      const aiMsg = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ai',
        text: result.reply,
        time: formatTimeNow(),
        latencyMs: result.latencyMs,
        engine: result.engine,
        crmNote: result.crmNote,
        pixCard: result.pixCard || null,
        quickReplies: result.quickReplies || [],
      };

      setState((prev) => {
        // Update schedule slots
        let nextSlots = prev.slots.map((s) => ({ ...s }));
        let nextSlotId = prev.leads.find((l) => l.id === leadId)?.slotId || null;
        let nextSlotLabel = prev.leads.find((l) => l.id === leadId)?.slotLabel || null;

        if (result.slotAction) {
          const action = result.slotAction;
          if (action.type === 'reserve' && action.slotId) {
            // Release previous slot if any
            if (action.oldSlotId && action.oldSlotId !== action.slotId) {
              nextSlots = nextSlots.map((s) =>
                s.id === action.oldSlotId
                  ? { ...s, status: 'available', leadId: null, leadName: null, serviceName: null }
                  : s
              );
            }
            nextSlots = nextSlots.map((s) =>
              s.id === action.slotId
                ? {
                    ...s,
                    status: 'reserved',
                    leadId,
                    leadName: targetLead.name,
                    serviceName: result.serviceName,
                  }
                : s
            );
            const booked = nextSlots.find((s) => s.id === action.slotId);
            if (booked) {
              nextSlotId = booked.id;
              nextSlotLabel = `${booked.day} • ${booked.time}`;
            }
          } else if (action.type === 'reschedule' && action.newSlotId) {
            if (action.oldSlotId) {
              nextSlots = nextSlots.map((s) =>
                s.id === action.oldSlotId
                  ? { ...s, status: 'available', leadId: null, leadName: null, serviceName: null }
                  : s
              );
            }
            nextSlots = nextSlots.map((s) =>
              s.id === action.newSlotId
                ? {
                    ...s,
                    status: action.status || 'reserved',
                    leadId,
                    leadName: targetLead.name,
                    serviceName: result.serviceName,
                  }
                : s
            );
            const moved = nextSlots.find((s) => s.id === action.newSlotId);
            if (moved) {
              nextSlotId = moved.id;
              nextSlotLabel = `${moved.day} • ${moved.time}`;
            }
          } else if (action.type === 'confirm' && action.slotId) {
            nextSlots = nextSlots.map((s) =>
              s.id === action.slotId
                ? {
                    ...s,
                    status: 'confirmed',
                    leadId,
                    leadName: targetLead.name,
                    serviceName: result.serviceName,
                  }
                : s
            );
            const confirmed = nextSlots.find((s) => s.id === action.slotId);
            if (confirmed) {
              nextSlotId = confirmed.id;
              nextSlotLabel = `${confirmed.day} • ${confirmed.time}`;
            }
          }
        }

        // Mark prior Pix cards as paid if stage reached concluido
        const prevMsgs = prev.messagesByLead[leadId] || [];
        const updatedPrevMsgs =
          result.pixStatus === 'paid'
            ? prevMsgs.map((m) =>
                m.pixCard ? { ...m, pixCard: { ...m.pixCard, paid: true } } : m
              )
            : prevMsgs;

        const nextLeads = prev.leads.map((l) => {
          if (l.id !== leadId) return l;
          return {
            ...l,
            stage: result.stage,
            serviceId: result.serviceId,
            serviceName: result.serviceName,
            value: result.value,
            slotId: nextSlotId,
            slotLabel: nextSlotLabel,
            pixStatus: result.pixStatus,
            pixCode: result.pixCode ?? l.pixCode,
            intentTag: result.intentTag,
            rescheduled: result.rescheduled,
            updatedAt: 'Agora',
          };
        });

        const newLog = {
          id: `log-${Date.now()}`,
          time: formatTimeNow(),
          type: result.logType || 'info',
          text: result.logText || `${targetLead.name} atualizado pela IA`,
        };

        return {
          ...prev,
          leads: nextLeads,
          slots: nextSlots,
          messagesByLead: {
            ...prev.messagesByLead,
            [leadId]: [...updatedPrevMsgs, aiMsg],
          },
          logs: [newLog, ...prev.logs].slice(0, 25),
          responseLatencies: [...prev.responseLatencies, result.latencyMs].slice(-20),
        };
      });

      setIsTyping(false);
      triggerHighlight(leadId);
      if (result.crmNote) {
        showToast(result.crmNote);
      }
    },
    [apiKey, isTyping, showToast, triggerHighlight]
  );

  const handleCreateNewLead = useCallback(() => {
    if (isTyping) return;
    const template = DEMO_PROSPECTS[prospectCounter.current % DEMO_PROSPECTS.length];
    prospectCounter.current += 1;
    const newId = `lead-${Date.now()}`;
    const timeNow = formatTimeNow();

    const newLead = {
      id: newId,
      name: template.name,
      phone: template.phone,
      avatar: template.avatar,
      avatarBg: template.avatarBg,
      stage: 'novo',
      serviceId: 'avaliacao-estetica',
      serviceName: 'Avaliação Estética',
      value: 250,
      slotId: null,
      slotLabel: null,
      pixStatus: 'none',
      pixCode: null,
      intentTag: 'Novo Contato',
      rescheduled: false,
      updatedAt: 'Agora',
      lastMessage: 'Olá! Acabei de clicar no link do WhatsApp.',
    };

    const welcomeMsgs = [
      {
        id: `m-${newId}-1`,
        sender: 'ai',
        text: `Olá, ${template.name.split(' ')[0]}! 👋 Bem-vindo(a) ao **OmniFlow AI**.\n\nEstou pronta para te enviar um orçamento, verificar horários livres ou já reservar seu atendimento via Pix. Como posso ajudar hoje?`,
        time: timeNow,
        latencyMs: 620,
        engine: 'local',
        crmNote: `Novo lead ${template.name} criado automaticamente em Novo Lead`,
        quickReplies: [
          'Quero orçamento do Pacote Completo',
          'Agendar Avaliação Estética amanhã às 14:00',
          'Preciso de Atendimento Prioritário hoje',
        ],
      },
    ];

    setState((prev) => ({
      ...prev,
      activeLeadId: newId,
      leads: [newLead, ...prev.leads],
      messagesByLead: {
        ...prev.messagesByLead,
        [newId]: welcomeMsgs,
      },
      logs: [
        {
          id: `log-${Date.now()}`,
          time: timeNow,
          type: 'lead',
          text: `Novo lead ${template.name} entrou pelo WhatsApp → coluna Novo Lead`,
        },
        ...prev.logs,
      ].slice(0, 25),
    }));

    triggerHighlight(newId);
    showToast(`Novo lead ${template.name} criado em Novo Lead!`);
  }, [isTyping, showToast, triggerHighlight]);

  const handleSimulateAction = useCallback(
    (actionType) => {
      if (isTyping) return;
      const snapshot = stateRef.current;
      const active = snapshot.leads.find((l) => l.id === snapshot.activeLeadId) || snapshot.leads[0];

      if (actionType === 'quote') {
        // Pick a lead in 'novo' if available, or active lead
        const target =
          active.stage === 'novo' || active.stage === 'negociacao'
            ? active
            : snapshot.leads.find((l) => l.stage === 'novo') || active;
        sendMessageForLead(
          target.id,
          'Oi! Quero um orçamento do Pacote Completo e saber quais horários vocês têm livres amanhã.'
        );
      } else if (actionType === 'booking') {
        const target =
          active.stage === 'novo' || active.stage === 'negociacao'
            ? active
            : snapshot.leads.find((l) => l.stage === 'negociacao' || l.stage === 'novo') || active;
        const freeSlot =
          snapshot.slots.find((s) => s.day === 'Amanhã' && s.status === 'available') ||
          snapshot.slots.find((s) => s.status === 'available');
        const slotPhrase = freeSlot ? `${freeSlot.day.toLowerCase()} às ${freeSlot.time}` : 'amanhã às 14:00';
        sendMessageForLead(
          target.id,
          `Perfeito! Quero fechar o Pacote Completo e agendar para ${slotPhrase}. Pode gerar o Pix!`
        );
      } else if (actionType === 'reschedule') {
        // Prefer an already scheduled/booked lead so reschedule shows slot release + new slot booking!
        const scheduledTarget =
          active.slotId
            ? active
            : snapshot.leads.find((l) => l.slotId && l.stage === 'agendado') ||
              snapshot.leads.find((l) => l.slotId) ||
              active;
        const targetFreeSlot =
          snapshot.slots.find((s) => s.time === '17:00' && s.status === 'available') ||
          snapshot.slots.find((s) => s.status === 'available' && s.id !== scheduledTarget.slotId);
        const slotPhrase = targetFreeSlot
          ? `${targetFreeSlot.day.toLowerCase()} às ${targetFreeSlot.time}`
          : 'amanhã às 17:00';
        sendMessageForLead(
          scheduledTarget.id,
          `Oi! Surgiu um imprevisto no trabalho, consigo remarcar meu horário para ${slotPhrase}?`
        );
      }
    },
    [isTyping, sendMessageForLead]
  );

  const handleConfirmPix = useCallback(
    (leadId) => {
      sendMessageForLead(leadId, 'Acabei de fazer o pagamento do Pix! Pode confirmar meu agendamento?');
    },
    [sendMessageForLead]
  );

  const handleQuickBookSlot = useCallback(
    (slot) => {
      if (isTyping) return;
      const activeId = stateRef.current.activeLeadId;
      sendMessageForLead(
        activeId,
        `Quero agendar o horário de ${slot.day.toLowerCase()} às ${slot.time}, por favor!`
      );
    },
    [isTyping, sendMessageForLead]
  );

  const activeLead =
    state.leads.find((l) => l.id === state.activeLeadId) || state.leads[0];
  const activeMessages = state.messagesByLead[activeLead?.id] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/8 blur-3xl" />
        <div className="absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-cyan-500/8 blur-3xl" />
      </div>

      <Header
        hasApiKey={Boolean(apiKey)}
        onOpenApiModal={() => setIsApiModalOpen(true)}
        onResetDemo={handleResetDemo}
        totalLeads={state.leads.length}
      />

      {/* Split View Main Layout */}
      <main className="relative mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left Panel: Omnichannel WhatsApp Business Simulator */}
          <div className="lg:col-span-5 xl:col-span-4">
            <WhatsAppSimulator
              leads={state.leads}
              activeLead={activeLead}
              messages={activeMessages}
              isTyping={isTyping}
              onSelectLead={(id) => setState((prev) => ({ ...prev, activeLeadId: id }))}
              onCreateNewLead={handleCreateNewLead}
              onSendMessage={(text) => sendMessageForLead(activeLead.id, text)}
              onSimulateAction={handleSimulateAction}
              onConfirmPix={handleConfirmPix}
            />
          </div>

          {/* Right Panel: Executive KPIs + Live Kanban + Real-Time Schedule */}
          <div className="lg:col-span-7 xl:col-span-8">
            <ExecutiveDashboard
              leads={state.leads}
              slots={state.slots}
              logs={state.logs}
              responseLatencies={state.responseLatencies}
              activeLeadId={activeLead?.id}
              highlightedLeadId={state.highlightedLeadId}
              onSelectLead={(id) => setState((prev) => ({ ...prev, activeLeadId: id }))}
              onConfirmPix={handleConfirmPix}
              onQuickBookSlot={handleQuickBookSlot}
            />
          </div>
        </div>
      </main>

      {/* Live Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-40 flex max-w-md items-center gap-2 rounded-xl border border-emerald-500/40 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-emerald-200 shadow-2xl shadow-emerald-950/60 backdrop-blur-md">
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <ApiKeyModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}
