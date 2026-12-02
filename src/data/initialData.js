export const STORAGE_KEY = 'omniflow_ai_crm_state_v1';
export const API_KEY_STORAGE = 'omniflow_ai_gemini_key_v1';

export const SERVICES = [
  {
    id: 'avaliacao-estetica',
    name: 'Avaliação Estética',
    shortName: 'Avaliação Estética',
    price: 250,
    duration: '45 min',
    badge: 'Entrada',
    accent: 'sky',
    description: 'Diagnóstico facial 3D completo com plano clínico personalizado.',
    keywords: ['avaliacao', 'avaliação', 'estetica', 'estética', 'consulta', 'diagnostico', 'diagnóstico', '250'],
  },
  {
    id: 'pacote-completo',
    name: 'Pacote Completo',
    shortName: 'Pacote Completo',
    price: 1290,
    duration: '2h 00min',
    badge: 'Mais Vendido',
    accent: 'emerald',
    description: 'Protocolo premium completo + bioestimulador + retorno de acompanhamento.',
    keywords: ['pacote', 'completo', 'premium', 'harmonizacao', 'harmonização', '1290', '1.290', 'protocolo'],
  },
  {
    id: 'atendimento-prioritario',
    name: 'Atendimento Prioritário',
    shortName: 'Atendimento Prioritário',
    price: 490,
    duration: '60 min',
    badge: 'VIP Express',
    accent: 'amber',
    description: 'Encaixe prioritário no mesmo dia com especialista sênior e concierge.',
    keywords: ['prioritario', 'prioritário', 'vip', 'urgente', 'urgencia', 'urgência', 'encaixe', 'express', '490'],
  },
];

export const KANBAN_COLUMNS = [
  {
    id: 'novo',
    title: 'Novo Lead',
    shortTitle: 'Novo Lead',
    accent: 'sky',
    dotClass: 'bg-sky-400',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    headerBorder: 'border-t-sky-500/70',
    description: 'Leads captados pelo WhatsApp aguardando qualificação',
  },
  {
    id: 'negociacao',
    title: 'Em Negociação',
    shortTitle: 'Negociação',
    accent: 'amber',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    headerBorder: 'border-t-amber-500/70',
    description: 'Orçamento enviado e objeções tratadas pela IA',
  },
  {
    id: 'agendado',
    title: 'Agendado / Pix Gerado',
    shortTitle: 'Agendado / Pix',
    accent: 'violet',
    dotClass: 'bg-violet-400',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    headerBorder: 'border-t-violet-500/70',
    description: 'Horário reservado na agenda com cobrança Pix emitida',
  },
  {
    id: 'concluido',
    title: 'Concluído',
    shortTitle: 'Concluído',
    accent: 'emerald',
    dotClass: 'bg-emerald-400',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    headerBorder: 'border-t-emerald-500/70',
    description: 'Pix compensado e venda confirmada no faturamento',
  },
];

export function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatTimeNow() {
  const now = new Date();
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function generatePixCode(leadName, amount, slotLabel) {
  const cleanName = (leadName || 'CLIENTE').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12);
  const hash = Math.abs(
    `${cleanName}-${amount}-${slotLabel}-${Date.now()}`.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  )
    .toString(36)
    .toUpperCase()
    .padStart(8, '0')
    .slice(0, 8);
  return `00020126580014BR.GOV.BCB.PIX0136omniflow-ai-crm@pagamentos.com.br520400005303986540${amount}5802BR5914OMNIFLOW_CLINIC6009SAO_PAULO62120508OMNI${hash}6304A9F2`;
}

export function createInitialState() {
  const initialSlots = [
    { id: 'hoje-0900', day: 'Hoje', time: '09:00', status: 'confirmed', leadId: 'lead-rafaela', leadName: 'Rafaela Torres', serviceName: 'Pacote Completo' },
    { id: 'hoje-1030', day: 'Hoje', time: '10:30', status: 'reserved', leadId: 'lead-bruno', leadName: 'Bruno Almeida', serviceName: 'Atendimento Prioritário' },
    { id: 'hoje-1400', day: 'Hoje', time: '14:00', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'hoje-1530', day: 'Hoje', time: '15:30', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'hoje-1700', day: 'Hoje', time: '17:00', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'amanha-0900', day: 'Amanhã', time: '09:00', status: 'confirmed', leadId: 'lead-fernanda', leadName: 'Fernanda Lima', serviceName: 'Avaliação Estética' },
    { id: 'amanha-1030', day: 'Amanhã', time: '10:30', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'amanha-1400', day: 'Amanhã', time: '14:00', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'amanha-1530', day: 'Amanhã', time: '15:30', status: 'available', leadId: null, leadName: null, serviceName: null },
    { id: 'amanha-1700', day: 'Amanhã', time: '17:00', status: 'available', leadId: null, leadName: null, serviceName: null },
  ];

  const initialLeads = [
    {
      id: 'lead-camila',
      name: 'Camila Mendes',
      phone: '+55 11 98421-7730',
      avatar: 'CM',
      avatarBg: 'from-emerald-500 to-teal-600',
      stage: 'novo',
      serviceId: 'avaliacao-estetica',
      serviceName: 'Avaliação Estética',
      value: 250,
      slotId: null,
      slotLabel: null,
      pixStatus: 'none',
      pixCode: null,
      intentTag: 'Interesse Inicial',
      rescheduled: false,
      updatedAt: 'Agora',
      lastMessage: 'Olá! Vi o anúncio de vocês no Instagram e quero conhecer os serviços.',
    },
    {
      id: 'lead-bruno',
      name: 'Bruno Almeida',
      phone: '+55 11 99104-3318',
      avatar: 'BA',
      avatarBg: 'from-violet-500 to-indigo-600',
      stage: 'agendado',
      serviceId: 'atendimento-prioritario',
      serviceName: 'Atendimento Prioritário',
      value: 490,
      slotId: 'hoje-1030',
      slotLabel: 'Hoje • 10:30',
      pixStatus: 'pending',
      pixCode: generatePixCode('Bruno Almeida', 490, 'Hoje-1030'),
      intentTag: 'Pix Gerado',
      rescheduled: false,
      updatedAt: 'há 4 min',
      lastMessage: 'Perfeito, vou fazer o Pix agora para garantir o encaixe das 10:30.',
    },
    {
      id: 'lead-rafaela',
      name: 'Rafaela Torres',
      phone: '+55 11 97652-1190',
      avatar: 'RT',
      avatarBg: 'from-sky-500 to-cyan-600',
      stage: 'concluido',
      serviceId: 'pacote-completo',
      serviceName: 'Pacote Completo',
      value: 1290,
      slotId: 'hoje-0900',
      slotLabel: 'Hoje • 09:00',
      pixStatus: 'paid',
      pixCode: null,
      intentTag: 'Venda Fechada',
      rescheduled: false,
      updatedAt: 'há 18 min',
      lastMessage: 'Comprovante enviado! Obrigada pela agilidade no atendimento.',
    },
    {
      id: 'lead-fernanda',
      name: 'Fernanda Lima',
      phone: '+55 21 98210-4402',
      avatar: 'FL',
      avatarBg: 'from-amber-500 to-orange-600',
      stage: 'concluido',
      serviceId: 'avaliacao-estetica',
      serviceName: 'Avaliação Estética',
      value: 250,
      slotId: 'amanha-0900',
      slotLabel: 'Amanhã • 09:00',
      pixStatus: 'paid',
      pixCode: null,
      intentTag: 'Venda Fechada',
      rescheduled: false,
      updatedAt: 'há 32 min',
      lastMessage: 'Agendamento confirmado para amanhã às 09:00!',
    },
  ];

  const initialMessages = {
    'lead-camila': [
      {
        id: 'm-camila-1',
        sender: 'client',
        text: 'Olá! Vi o perfil da clínica e gostaria de saber como funcionam os atendimentos.',
        time: '14:02',
      },
      {
        id: 'm-camila-2',
        sender: 'ai',
        text: 'Olá, Camila! 👋 Sou a **Clara, Agente Autônoma do OmniFlow AI**.\n\nPosso montar seu orçamento personalizado, consultar nossa agenda em tempo real e já liberar seu Pix de reserva em segundos.\n\nVocê busca uma **Avaliação Estética (R$ 250)**, nosso **Pacote Completo (R$ 1.290)** ou **Atendimento Prioritário (R$ 490)**?',
        time: '14:02',
        latencyMs: 740,
        engine: 'local',
        crmNote: 'Lead captado automaticamente na coluna Novo Lead',
        quickReplies: [
          'Quero orçamento do Pacote Completo',
          'Quais horários livres amanhã?',
          'Como funciona o Atendimento Prioritário?',
        ],
      },
    ],
    'lead-bruno': [
      {
        id: 'm-bruno-1',
        sender: 'client',
        text: 'Preciso de um Atendimento Prioritário hoje de manhã, tem vaga?',
        time: '13:48',
      },
      {
        id: 'm-bruno-2',
        sender: 'ai',
        text: 'Temos sim, Bruno! ⚡ Reservei o encaixe VIP **Hoje às 10:30** para o **Atendimento Prioritário (R$ 490)**.\n\nSeu Pix de confirmação já foi gerado abaixo. Assim que o pagamento for identificado, seu agendamento é confirmado automaticamente.',
        time: '13:48',
        latencyMs: 820,
        engine: 'local',
        crmNote: 'Card movido para Agendado / Pix Gerado • Slot Hoje 10:30 reservado',
        pixCard: {
          amount: 490,
          serviceName: 'Atendimento Prioritário',
          slotLabel: 'Hoje • 10:30',
          code: initialLeads[1].pixCode,
          paid: false,
        },
        quickReplies: [
          'Já fiz o pagamento do Pix!',
          'Preciso remarcar para Hoje às 17:00',
        ],
      },
    ],
    'lead-rafaela': [
      {
        id: 'm-rafaela-1',
        sender: 'client',
        text: 'Acabei de pagar o Pix do Pacote Completo para Hoje às 09:00!',
        time: '13:15',
      },
      {
        id: 'm-rafaela-2',
        sender: 'ai',
        text: 'Pagamento Pix de **R$ 1.290** confirmado automaticamente! ✅\n\nSeu **Pacote Completo** está 100% garantido para **Hoje às 09:00**. Enviei o resumo e as orientações pré-procedimento no seu WhatsApp.',
        time: '13:15',
        latencyMs: 690,
        engine: 'local',
        crmNote: 'Pix compensado • Card movido para Concluído (+R$ 1.290 em Vendas Fechadas)',
      },
    ],
    'lead-fernanda': [
      {
        id: 'm-fernanda-1',
        sender: 'client',
        text: 'Pix da Avaliação Estética pago! Te vejo amanhã às 09:00.',
        time: '12:50',
      },
      {
        id: 'm-fernanda-2',
        sender: 'ai',
        text: 'Tudo certo, Fernanda! ✅ Pagamento de **R$ 250** confirmado e horário **Amanhã às 09:00** bloqueado exclusivamente para você.',
        time: '12:50',
        latencyMs: 710,
        engine: 'local',
        crmNote: 'Venda concluída e agenda sincronizada',
      },
    ],
  };

  const initialLogs = [
    {
      id: 'log-1',
      time: '14:02',
      type: 'lead',
      text: 'Novo lead Camila Mendes captado via WhatsApp Business (R$ 250 est.)',
    },
    {
      id: 'log-2',
      time: '13:48',
      type: 'booking',
      text: 'Bruno Almeida movido para Agendado / Pix Gerado • Slot Hoje 10:30 reservado',
    },
    {
      id: 'log-3',
      time: '13:15',
      type: 'sale',
      text: 'Pix R$ 1.290 confirmado • Rafaela Torres concluída no CRM',
    },
  ];

  return {
    activeLeadId: 'lead-camila',
    leads: initialLeads,
    slots: initialSlots,
    messagesByLead: initialMessages,
    logs: initialLogs,
    responseLatencies: [740, 820, 690, 710],
    highlightedLeadId: null,
  };
}
