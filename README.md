# OmniFlow AI — Autonomous Sales & Booking CRM

> **Link ao vivo (GitHub Pages):** **[https://lcszero44-cell.github.io/omniflow-ai-crm/](https://lcszero44-cell.github.io/omniflow-ai-crm/)**

Plataforma SaaS interativa onde um **Agente Recepcionista & Vendedor com IA** atende clientes em tempo real via simulador **WhatsApp Business** e controla automaticamente o **Quadro Kanban Comercial**, a **Agenda de Horários** e a **Geração/Confirmação de Pix** sem intervenção manual.

---

## Impacto Comercial

- **Atendimento 24/7 com SLA < 1.5s:** Elimina filas no WhatsApp e evita perda de leads quentes fora do horário comercial.
- **Qualificação e Fechamento Autônomo:** Apresenta catálogo de serviços, negocia objeções, consulta disponibilidade real de horários, gera Pix Copia e Cola e move oportunidades no funil automaticamente.
- **Zero Atrito em Remarcações:** Libera o horário antigo e bloqueia o novo slot em segundos, mantendo a taxa de ocupação alta e o CRM sempre atualizado.
- **Visibilidade Executiva em Tempo Real:** KPIs financeiros e operacionais recalculados a cada interação do cliente.

---

## Funcionalidades Principais

### 1. Simulador Omnichannel Estilo WhatsApp Business (Lado Esquerdo)
- **Catálogo de Serviços Interativo:**
  - **Avaliação Estética** — R$ 250 (45 min)
  - **Pacote Completo** — R$ 1.290 (2h 00min)
  - **Atendimento Prioritário** — R$ 490 (60 min)
- **Simulação Rápida em 1 Clique (Modo Recrutador):**
  - `Simular pedido de orçamento`
  - `Simular agendamento de horário`
  - `Simular remarcação`
- **Card de Pix Interativo no Chat:** Copia e Cola com botão de simulação de pagamento confirmado que avança o card para **Concluído** instantaneamente.
- **Múltiplos Leads & Criação de Novo Lead:** Alterne entre clientes no funil ou crie um novo lead entrando pelo WhatsApp em 1 clique.

### 2. Painel Executivo, Kanban Ao Vivo & Agenda (Lado Direito)
- **KPIs Dinâmicos:**
  - **Pipeline Total (R$)**
  - **Vendas Fechadas (R$)** + taxa de conversão
  - **Tempo Médio de Resposta (< 1.5s)** calculado ao vivo
  - **Agendamentos Confirmados** + barra de ocupação
- **Quadro Kanban com 4 Colunas Sincronizadas:**
  1. `Novo Lead`
  2. `Em Negociação`
  3. `Agendado / Pix Gerado`
  4. `Concluído`
- **Agenda em Tempo Real:** Slots de `Hoje` e `Amanhã` atualizados automaticamente a cada agendamento, pagamento ou remarcação (clique em um slot livre para agendar).
- **Telemetria da IA:** Registro cronológico das decisões autônomas executadas pelo agente no CRM.

### 3. Experiência Zero Atrito + IA Generativa Opcional
- **Motor Inteligente Local:** Funciona imediatamente ao abrir o link sem necessidade de backend ou chave de API.
- **Conexão Opcional com Google Gemini API:** Botão no topo para conectar uma API Key do Google Gemini (usando o SDK oficial `@google/genai` com `gemini-4-hydrogen`, evolução atual do legado `gemini-2.5-flash`) e testar respostas generativas com saída estruturada JSON ao vivo.
- **Persistência em `localStorage` + Botão `Resetar Demo`** para reiniciar a apresentação quando desejar.

---

## Stack Tecnológica

- **Frontend:** React 19 + Vite 6
- **Estilização:** Tailwind CSS v4
- **Ícones:** Lucide React
- **IA Generativa (Opcional):** `@google/genai` (Google Gemini Interactions API com Structured JSON Output)
- **CI/CD & Hospedagem:** GitHub Actions (`actions/deploy-pages@v4`) + GitHub Pages

---

## Como Executar Localmente

```bash
git clone https://github.com/lcszero44-cell/omniflow-ai-crm.git
cd omniflow-ai-crm
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
npm run preview
```

---

Desenvolvido por **Lucas (`lcszero44-cell`)** — Portfólio de Engenharia de Software & Agentes Autônomos de IA.
