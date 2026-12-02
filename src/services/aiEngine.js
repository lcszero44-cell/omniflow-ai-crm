import { SERVICES, formatBRL, generatePixCode } from '../data/initialData';

// Current recommended fast Gemini model (supersedes legacy gemini-2.5-flash)
export const GEMINI_LIVE_MODEL = 'gemini-4-hydrogen';

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function detectService(text, currentServiceId) {
  const norm = normalizeText(text);
  for (const svc of SERVICES) {
    if (svc.keywords.some((kw) => norm.includes(normalizeText(kw)))) {
      return svc;
    }
  }
  return SERVICES.find((s) => s.id === currentServiceId) || SERVICES[1];
}

function detectRequestedSlot(text, slots, currentSlotId) {
  const norm = normalizeText(text);
  const wantsHoje = norm.includes('hoje');
  const wantsAmanha = norm.includes('amanha');

  const timePatterns = [
    { time: '09:00', patterns: ['09:00', '9:00', '9h', '09h', 'nove'] },
    { time: '10:30', patterns: ['10:30', '10h30', 'dez e meia'] },
    { time: '14:00', patterns: ['14:00', '14h', '2h', '14 horas', 'duas'] },
    { time: '15:30', patterns: ['15:30', '15h30', 'tres e meia'] },
    { time: '17:00', patterns: ['17:00', '17h', '5h', '17 horas', 'cinco'] },
  ];

  let requestedTime = null;
  for (const tp of timePatterns) {
    if (tp.patterns.some((p) => norm.includes(p))) {
      requestedTime = tp.time;
      break;
    }
  }

  const availableSlots = slots.filter((s) => s.status === 'available' && s.id !== currentSlotId);

  if (requestedTime) {
    const exactMatch = slots.find((s) => {
      const dayMatches = wantsHoje ? s.day === 'Hoje' : wantsAmanha ? s.day === 'Amanhã' : true;
      return s.time === requestedTime && dayMatches && s.status === 'available';
    });
    if (exactMatch) return { slot: exactMatch, conflict: false, requestedTime };

    // Maybe requested time is taken on that day, check the other day
    const altSameTime = availableSlots.find((s) => s.time === requestedTime);
    if (altSameTime && !wantsHoje && !wantsAmanha) {
      return { slot: altSameTime, conflict: false, requestedTime };
    }

    return {
      slot: availableSlots[0] || null,
      conflict: true,
      requestedTime,
    };
  }

  if (wantsHoje) {
    const todaySlot = availableSlots.find((s) => s.day === 'Hoje');
    if (todaySlot) return { slot: todaySlot, conflict: false, requestedTime: null };
  }

  if (wantsAmanha) {
    const tomorrowSlot = availableSlots.find((s) => s.day === 'Amanhã');
    if (tomorrowSlot) return { slot: tomorrowSlot, conflict: false, requestedTime: null };
  }

  return { slot: availableSlots[0] || null, conflict: false, requestedTime: null };
}

/**
 * Deterministic, ultra-fast local intent & booking engine for zero-friction demo experience.
 */
export function runLocalAutonomousEngine({ userText, lead, slots }) {
  const norm = normalizeText(userText);
  const service = detectService(userText, lead.serviceId);
  const availableSlots = slots.filter((s) => s.status === 'available');
  const nextSlotsText = availableSlots
    .slice(0, 3)
    .map((s) => `**${s.day} às ${s.time}**`)
    .join(', ');

  // 1. Payment confirmation intent
  if (
    norm.includes('paguei') ||
    norm.includes('pago') ||
    norm.includes('comprovante') ||
    norm.includes('transferi') ||
    norm.includes('pix enviado') ||
    norm.includes('confirmar pagamento') ||
    norm.includes('confirmar pix')
  ) {
    const chosenSlot =
      slots.find((s) => s.id === lead.slotId) || detectRequestedSlot(userText, slots, lead.slotId).slot;

    return {
      reply: `Recebemos a confirmação do seu Pix de **${formatBRL(service.price)}**! ✅\n\nSeu **${service.name}** está **100% confirmado**${
        chosenSlot ? ` para **${chosenSlot.day} às ${chosenSlot.time}**` : ''
      }. Já atualizei seu status no CRM para **Concluído** e bloqueei sua sala na agenda.\n\nSe precisar remarcar ou tirar alguma dúvida antes do atendimento, é só chamar aqui!`,
      stage: 'concluido',
      serviceId: service.id,
      serviceName: service.name,
      value: service.price,
      slotAction: chosenSlot ? { type: 'confirm', slotId: chosenSlot.id } : null,
      pixStatus: 'paid',
      pixCard: null,
      intentTag: 'Venda Fechada',
      rescheduled: lead.rescheduled,
      crmNote: `Pix compensado • Card movido para Concluído (+${formatBRL(service.price)})`,
      logType: 'sale',
      logText: `Pix ${formatBRL(service.price)} confirmado • ${lead.name} movido(a) para Concluído`,
      quickReplies: ['Preciso remarcar meu horário', 'Quero adicionar outro serviço'],
    };
  }

  // 2. Reschedule intent
  if (
    norm.includes('remarcar') ||
    norm.includes('reagendar') ||
    norm.includes('trocar') ||
    norm.includes('mudar') ||
    norm.includes('alterar') ||
    norm.includes('imprevisto')
  ) {
    const { slot: newSlot, conflict, requestedTime } = detectRequestedSlot(userText, slots, lead.slotId);
    const oldSlot = slots.find((s) => s.id === lead.slotId);

    if (!newSlot) {
      return {
        reply: `Entendi perfeitamente o imprevisto! No momento todos os nossos horários de hoje e amanhã estão preenchidos. Deseja que eu te coloque na fila de encaixe VIP?`,
        stage: lead.stage,
        serviceId: service.id,
        serviceName: service.name,
        value: service.price,
        slotAction: null,
        pixStatus: lead.pixStatus,
        pixCard: null,
        intentTag: 'Fila de Espera',
        rescheduled: lead.rescheduled,
        crmNote: 'Agenda lotada • Lead sinalizado para encaixe VIP',
        logType: 'info',
        logText: `Tentativa de remarcação de ${lead.name} sem slots livres`,
        quickReplies: ['Sim, quero encaixe VIP'],
      };
    }

    const oldLabel = oldSlot ? `${oldSlot.day} às ${oldSlot.time}` : 'horário anterior';
    const newLabel = `${newSlot.day} • ${newSlot.time}`;
    const targetStage = lead.pixStatus === 'paid' ? 'concluido' : 'agendado';
    const conflictNote = conflict
      ? `O horário das **${requestedTime}** já estava ocupado, então aloquei automaticamente o melhor horário disponível (**${newSlot.day} às ${newSlot.time}**). `
      : '';

    return {
      reply: `Sem problema nenhum, ${lead.name.split(' ')[0]}! 🔄 ${conflictNote}Já fiz a **remarcação automática** sem custo adicional:\n\n• Horário liberado: ~~${oldLabel}~~\n• Novo horário reservado: **${newSlot.day} às ${newSlot.time}**\n• Serviço: **${service.name} (${formatBRL(service.price)})**\n\nSua agenda e seu cartão no CRM já foram atualizados em tempo real.`,
      stage: targetStage,
      serviceId: service.id,
      serviceName: service.name,
      value: service.price,
      slotAction: {
        type: 'reschedule',
        oldSlotId: lead.slotId,
        newSlotId: newSlot.id,
        status: lead.pixStatus === 'paid' ? 'confirmed' : 'reserved',
      },
      pixStatus: lead.pixStatus === 'none' ? 'pending' : lead.pixStatus,
      pixCard:
        lead.pixStatus !== 'paid'
          ? {
              amount: service.price,
              serviceName: service.name,
              slotLabel: newLabel,
              code: generatePixCode(lead.name, service.price, newLabel),
              paid: false,
            }
          : null,
      intentTag: 'Remarcado pela IA',
      rescheduled: true,
      crmNote: `Agenda atualizada: ${oldLabel} liberado → ${newLabel} reservado`,
      logType: 'reschedule',
      logText: `${lead.name} remarcou automaticamente para ${newLabel} (${oldLabel} liberado)`,
      quickReplies:
        lead.pixStatus !== 'paid'
          ? ['Já paguei o Pix!', 'Ver outros horários']
          : ['Perfeito, muito obrigado!'],
    };
  }

  // 3. Booking / closing / slot selection intent
  if (
    norm.includes('agendar') ||
    norm.includes('marcar') ||
    norm.includes('fechar') ||
    norm.includes('reservar') ||
    norm.includes('quero fazer') ||
    norm.includes('confirmar horario') ||
    norm.includes('14:00') ||
    norm.includes('14h') ||
    norm.includes('15:30') ||
    norm.includes('17:00') ||
    norm.includes('17h') ||
    norm.includes('10:30') ||
    norm.includes('09:00') ||
    norm.includes('amanha as') ||
    norm.includes('hoje as')
  ) {
    const { slot: chosenSlot, conflict, requestedTime } = detectRequestedSlot(userText, slots, lead.slotId);

    if (!chosenSlot) {
      return {
        reply: `Adoraria agendar seu **${service.name}**, mas nossa agenda de hoje e amanhã atingiu 100% de ocupação! Posso abrir um encaixe VIP se preferir.`,
        stage: 'negociacao',
        serviceId: service.id,
        serviceName: service.name,
        value: service.price,
        slotAction: null,
        pixStatus: 'none',
        pixCard: null,
        intentTag: 'Em Negociação',
        rescheduled: false,
        crmNote: 'Negociação ativa • Aguardando abertura de vaga',
        logType: 'info',
        logText: `${lead.name} solicitou agendamento sem vagas livres`,
        quickReplies: ['Ver Atendimento Prioritário'],
      };
    }

    const slotLabel = `${chosenSlot.day} • ${chosenSlot.time}`;
    const pixCode = generatePixCode(lead.name, service.price, slotLabel);
    const conflictNote = conflict
      ? `O horário das **${requestedTime}** já está reservado, mas garanti para você o próximo horário livre: **${chosenSlot.day} às ${chosenSlot.time}**!\n\n`
      : '';

    return {
      reply: `Excelente escolha, ${lead.name.split(' ')[0]}! 🎉 ${conflictNote}Pré-reservei seu horário automaticamente:\n\n• Serviço: **${service.name}** (${service.duration})\n• Horário: **${chosenSlot.day} às ${chosenSlot.time}**\n• Investimento: **${formatBRL(service.price)}**\n\nGerei o **Pix Copia e Cola** abaixo para travar sua vaga definitivamente. Assim que compensar, confirmo na hora!`,
      stage: 'agendado',
      serviceId: service.id,
      serviceName: service.name,
      value: service.price,
      slotAction: {
        type: 'reserve',
        oldSlotId: lead.slotId,
        slotId: chosenSlot.id,
      },
      pixStatus: 'pending',
      pixCode,
      pixCard: {
        amount: service.price,
        serviceName: service.name,
        slotLabel,
        code: pixCode,
        paid: false,
      },
      intentTag: 'Pix Gerado',
      rescheduled: false,
      crmNote: `Card movido para Agendado / Pix Gerado • Slot ${slotLabel} bloqueado`,
      logType: 'booking',
      logText: `${lead.name} agendou ${service.name} (${slotLabel}) • Pix ${formatBRL(service.price)} gerado`,
      quickReplies: [
        'Já paguei o Pix!',
        'Preciso remarcar para às 17:00',
      ],
    };
  }

  // 4. Quote / pricing / catalog / objection handling intent
  if (
    norm.includes('orcamento') ||
    norm.includes('preco') ||
    norm.includes('valor') ||
    norm.includes('quanto') ||
    norm.includes('custa') ||
    norm.includes('pacote') ||
    norm.includes('avaliacao') ||
    norm.includes('prioritario') ||
    norm.includes('desconto') ||
    norm.includes('parcela') ||
    norm.includes('catalogo') ||
    norm.includes('servicos') ||
    norm.includes('horarios')
  ) {
    const isAskingSchedule = norm.includes('horarios') || norm.includes('vaga') || norm.includes('disponivel');
    const quoteReply = isAskingSchedule
      ? `Consultei nossa agenda ao vivo agora! 📅 Os próximos horários livres são: ${nextSlotsText || 'Amanhã às 14:00'}.\n\nPara o **${service.name}** (**${formatBRL(service.price)}** • ${service.duration}), qual desses horários fica melhor para você já reservar?`
      : `Com certeza! Montei sua proposta personalizada na hora para o **${service.name}**:\n\n💎 **${service.name}** — **${formatBRL(service.price)}** (${service.duration})\n_${service.description}_\n\nTambém temos:\n• **Avaliação Estética**: R$ 250 (45 min)\n• **Atendimento Prioritário**: R$ 490 (encaixe VIP)\n• **Pacote Completo**: R$ 1.290 (mais escolhido — 100% inclusivo)\n\nTemos vagas livres em ${nextSlotsText || '**Amanhã às 14:00**'}. Quer que eu já reserve seu horário e gere o Pix?`;

    return {
      reply: quoteReply,
      stage: lead.stage === 'agendado' || lead.stage === 'concluido' ? lead.stage : 'negociacao',
      serviceId: service.id,
      serviceName: service.name,
      value: service.price,
      slotAction: null,
      pixStatus: lead.pixStatus,
      pixCard: null,
      intentTag: 'Orçamento Enviado',
      rescheduled: lead.rescheduled,
      crmNote: `Card atualizado em Em Negociação • Proposta ${service.name} (${formatBRL(service.price)})`,
      logType: 'quote',
      logText: `Proposta de ${service.name} (${formatBRL(service.price)}) enviada para ${lead.name} → Em Negociação`,
      quickReplies: [
        `Quero agendar ${service.shortName} amanhã às 14:00`,
        'Prefiro Atendimento Prioritário hoje às 15:30',
        'Quero Avaliação Estética amanhã às 10:30',
      ],
    };
  }

  // 5. Fallback / General greeting or thank you
  if (norm.includes('obrigad') || norm.includes('valeu') || norm.includes('perfeito') || norm.includes('otimo')) {
    return {
      reply: `Eu que agradeço, ${lead.name.split(' ')[0]}! 😊 Qualquer ajuste de horário, dúvida ou novo serviço, estou online 24/7 por aqui.`,
      stage: lead.stage,
      serviceId: lead.serviceId,
      serviceName: lead.serviceName,
      value: lead.value,
      slotAction: null,
      pixStatus: lead.pixStatus,
      pixCard: null,
      intentTag: lead.intentTag,
      rescheduled: lead.rescheduled,
      crmNote: 'Atendimento registrado no histórico omnichannel',
      logType: 'info',
      logText: `${lead.name} respondeu positivamente no WhatsApp`,
      quickReplies: ['Quero simular outro agendamento', 'Ver catálogo de serviços'],
    };
  }

  return {
    reply: `Entendi, ${lead.name.split(' ')[0]}! Posso te ajudar agora mesmo com:\n\n1️⃣ **Orçamento instantâneo** (Avaliação Estética R$ 250, Atendimento Prioritário R$ 490 ou Pacote Completo R$ 1.290)\n2️⃣ **Agendamento ao vivo** (próximas vagas: ${nextSlotsText || 'Amanhã às 14:00'})\n3️⃣ **Remarcação em 1 clique** sem burocracia\n\nComo prefere seguir?`,
    stage: lead.stage === 'novo' ? 'negociacao' : lead.stage,
    serviceId: lead.serviceId,
    serviceName: lead.serviceName,
    value: lead.value,
    slotAction: null,
    pixStatus: lead.pixStatus,
    pixCard: null,
    intentTag: 'Qualificação IA',
    rescheduled: lead.rescheduled,
    crmNote: 'Agente qualificou a conversa e moveu para Em Negociação',
    logType: 'quote',
    logText: `Agente IA iniciou qualificação de ${lead.name}`,
    quickReplies: [
      'Quero orçamento do Pacote Completo',
      'Agendar para Amanhã às 14:00',
      'Preciso remarcar meu horário',
    ],
  };
}

/**
 * Optional Live Google Gemini Engine using @google/genai Interactions API (gemini-4-hydrogen).
 * Automatically falls back to the local autonomous engine on error so the UX never breaks.
 */
export async function processAgentTurn({ userText, lead, slots, history, apiKey }) {
  const startTime = performance.now();

  if (!apiKey || !apiKey.trim()) {
    // Realistic ultra-fast AI response delay (550ms - 950ms) so latency KPI stays authentic < 1.5s
    const simulatedDelay = 580 + Math.floor(Math.random() * 340);
    await new Promise((resolve) => setTimeout(resolve, simulatedDelay));
    const localResult = runLocalAutonomousEngine({ userText, lead, slots });
    return {
      ...localResult,
      latencyMs: Math.round(performance.now() - startTime),
      engine: 'local',
    };
  }

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

    const availableSlotList = slots
      .filter((s) => s.status === 'available')
      .map((s) => `${s.id} (${s.day} ${s.time})`)
      .join(', ');

    const recentHistory = (history || [])
      .slice(-6)
      .map((m) => `${m.sender === 'client' ? 'Cliente' : 'Agente IA'}: ${m.text}`)
      .join('\n');

    const systemInstruction = `Você é Clara, a Agente Autônoma de Vendas, Recepção e Agendamento do OmniFlow AI no WhatsApp Business.
Responda em Português do Brasil de forma consultiva, calorosa, objetiva e orientada à conversão (use markdown leve com **negrito**).

Catálogo oficial de serviços:
- avaliacao-estetica: Avaliação Estética — R$ 250 (45 min)
- pacote-completo: Pacote Completo — R$ 1.290 (2h)
- atendimento-prioritario: Atendimento Prioritário — R$ 490 (60 min)

Estado atual do lead:
- Nome: ${lead.name}
- Coluna Kanban atual: ${lead.stage} (opções válidas: "novo", "negociacao", "agendado", "concluido")
- Serviço atual: ${lead.serviceId} (${lead.serviceName} - R$ ${lead.value})
- Horário atual: ${lead.slotId || 'nenhum'} (${lead.slotLabel || 'sem agendamento'})
- Status Pix atual: ${lead.pixStatus}

Slots LIVRES agora na agenda: ${availableSlotList || 'nenhum livre'}

Regras de controle do CRM:
1. Se o cliente pedir orçamento, preços ou detalhes → mova stage para "negociacao", actionType "none".
2. Se o cliente quiser agendar ou escolher um horário → escolha um slotId da lista de slots LIVRES, mova stage para "agendado", actionType "reserve", gere Pix.
3. Se o cliente pedir para remarcar/trocar horário → escolha um novo slotId da lista de slots LIVRES, actionType "reschedule", mantenha "concluido" se já pagou Pix ou "agendado" se pendente.
4. Se o cliente disser que pagou o Pix / enviou comprovante → mova stage para "concluido", actionType "confirm".`;

    const responseSchema = {
      type: 'object',
      properties: {
        reply: { type: 'string', description: 'Mensagem de resposta no WhatsApp em PT-BR' },
        stage: { type: 'string', enum: ['novo', 'negociacao', 'agendado', 'concluido'] },
        serviceId: {
          type: 'string',
          enum: ['avaliacao-estetica', 'pacote-completo', 'atendimento-prioritario'],
        },
        actionType: { type: 'string', enum: ['none', 'reserve', 'reschedule', 'confirm'] },
        slotId: { type: 'string', description: 'ID de um slot livre da agenda ou string vazia' },
        intentTag: { type: 'string', description: 'Etiqueta curta de 2-3 palavras para o card Kanban' },
        crmNote: { type: 'string', description: 'Resumo curto da ação executada no CRM' },
        quickReplies: {
          type: 'array',
          items: { type: 'string' },
          description: 'Até 3 sugestões curtas de próxima resposta do cliente',
        },
      },
      required: ['reply', 'stage', 'serviceId', 'actionType', 'slotId', 'intentTag', 'crmNote', 'quickReplies'],
    };

    const promptInput = `Histórico recente:\n${recentHistory || '(início da conversa)'}\n\nNova mensagem do cliente:\n"${userText}"`;

    const interaction = await ai.interactions.create({
      model: GEMINI_LIVE_MODEL,
      system_instruction: systemInstruction,
      input: promptInput,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: responseSchema,
      },
    });

    const rawText = interaction.output_text || '';
    const parsed = JSON.parse(rawText);
    const service = SERVICES.find((s) => s.id === parsed.serviceId) || SERVICES[1];

    // Validate slot chosen by LLM against actual available slots
    let targetSlot = slots.find((s) => s.id === parsed.slotId && s.status === 'available');
    if ((parsed.actionType === 'reserve' || parsed.actionType === 'reschedule') && !targetSlot) {
      targetSlot = slots.find((s) => s.status === 'available' && s.id !== lead.slotId) || null;
    }

    let slotAction = null;
    let pixStatus = lead.pixStatus;
    let pixCode = lead.pixCode;
    let pixCard = null;
    let rescheduled = lead.rescheduled;
    let logType = 'quote';
    let logText = `[Gemini Live] ${lead.name}: ${parsed.crmNote}`;

    if (parsed.actionType === 'reserve' && targetSlot) {
      const slotLabel = `${targetSlot.day} • ${targetSlot.time}`;
      pixCode = generatePixCode(lead.name, service.price, slotLabel);
      pixStatus = 'pending';
      slotAction = { type: 'reserve', oldSlotId: lead.slotId, slotId: targetSlot.id };
      pixCard = {
        amount: service.price,
        serviceName: service.name,
        slotLabel,
        code: pixCode,
        paid: false,
      };
      logType = 'booking';
    } else if (parsed.actionType === 'reschedule' && targetSlot) {
      const slotLabel = `${targetSlot.day} • ${targetSlot.time}`;
      rescheduled = true;
      slotAction = {
        type: 'reschedule',
        oldSlotId: lead.slotId,
        newSlotId: targetSlot.id,
        status: lead.pixStatus === 'paid' ? 'confirmed' : 'reserved',
      };
      if (lead.pixStatus !== 'paid') {
        pixCode = generatePixCode(lead.name, service.price, slotLabel);
        pixStatus = 'pending';
        pixCard = {
          amount: service.price,
          serviceName: service.name,
          slotLabel,
          code: pixCode,
          paid: false,
        };
      }
      logType = 'reschedule';
    } else if (parsed.actionType === 'confirm') {
      const confirmSlot = slots.find((s) => s.id === lead.slotId) || targetSlot;
      pixStatus = 'paid';
      slotAction = confirmSlot ? { type: 'confirm', slotId: confirmSlot.id } : null;
      logType = 'sale';
    }

    return {
      reply: parsed.reply,
      stage: parsed.stage,
      serviceId: service.id,
      serviceName: service.name,
      value: service.price,
      slotAction,
      pixStatus,
      pixCode,
      pixCard,
      intentTag: parsed.intentTag || 'IA Generativa',
      rescheduled,
      crmNote: `${parsed.crmNote} (Gemini Live)`,
      logType,
      logText,
      quickReplies: Array.isArray(parsed.quickReplies) ? parsed.quickReplies.slice(0, 3) : [],
      latencyMs: Math.round(performance.now() - startTime),
      engine: 'gemini',
    };
  } catch (err) {
    // Graceful fallback to local autonomous engine with transparent warning note
    const fallback = runLocalAutonomousEngine({ userText, lead, slots });
    return {
      ...fallback,
      crmNote: `${fallback.crmNote} • Fallback local (verifique sua Gemini API Key)`,
      latencyMs: Math.round(performance.now() - startTime),
      engine: 'local-fallback',
      error: err?.message || 'Falha ao conectar com Gemini API',
    };
  }
}
