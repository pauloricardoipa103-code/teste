# 📱 Guia de Integração n8n + WhatsApp

Este guia explica como configurar a automação para enviar mensagens do app para um grupo do WhatsApp usando n8n.

## 🎯 Objetivo

Capturar automaticamente as mensagens enviadas pelo app e reencaminhá-las para um grupo do WhatsApp, permitindo que toda a equipe acompanhe as atividades em tempo real.

## 📋 Pré-requisitos

1. **Servidor n8n** (pode ser self-hosted ou cloud)
2. **Evolution API** ou **WhatsApp Business API** para envio de mensagens
3. **ID do Grupo WhatsApp** que receberá as mensagens

---

## 🚀 Parte 1: Configurar Evolution API (Recomendado)

### Opção A: Usar Evolution API Cloud (Mais Fácil)
1. Acesse: https://evolution-api.com
2. Crie uma conta
3. Crie uma instância
4. Conecte seu WhatsApp escaneando o QR Code
5. Anote:
   - URL da API
   - Nome da instância
   - API Key

### Opção B: Self-Host Evolution API (Docker)
```bash
# Clone o repositório
git clone https://github.com/EvolutionAPI/evolution-api.git
cd evolution-api

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas configurações

# Inicie com Docker
docker-compose up -d
```

### Obter ID do Grupo WhatsApp
1. Abra o Evolution API Swagger: `http://seu-servidor:8080/docs`
2. Use o endpoint `/group/fetchAllGroups/{instance}`
3. Procure seu grupo na lista
4. Copie o `id` (ex: `5562991234567-1234567890@g.us`)

---

## ⚙️ Parte 2: Configurar Workflow no n8n

### Passo 1: Criar Novo Workflow

1. Acesse seu n8n
2. Clique em "New Workflow"
3. Nomeie como "App Equatorial → WhatsApp Grupo"

### Passo 2: Adicionar Webhook Node

1. Adicione node **"Webhook"**
2. Configure:
   - **HTTP Method**: POST
   - **Path**: `app-equatorial` (ou outro nome)
3. Copie a URL gerada (será algo como: `https://seu-n8n.com/webhook/app-equatorial`)

### Passo 3: Adicionar Code Node (Formatação)

1. Adicione node **"Code"**
2. Cole o código:

```javascript
// Receber dados do webhook
const data = $input.all()[0].json;
const record = data.record;
const eventType = data.eventType;

// Função auxiliar para formatar data/hora
const formatDateTime = (isoString) => {
  if (!isoString) return '---';
  return new Date(isoString).toLocaleString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Função para calcular duração
const calculateDuration = (start, end) => {
  if (!start || !end) return '0h 0m';
  const diff = new Date(end).getTime() - new Date(start).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

// Preparar encarregados
const encarregados = [
  record.encarregado1, 
  record.encarregado2, 
  record.encarregado3, 
  record.encarregado4
].filter(Boolean).join(', ');

// Montar mensagem baseada no tipo de evento
let message = '';
let emoji = '';

if (eventType === 'start_travel') {
  emoji = '🚗';
  message = `${emoji} *INÍCIO DE DESLOCAMENTO*

📅 *Data:* ${record.dateStr}
📍 *Destino:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}` : ''}
👥 *Equipe:* ${record.equipe}
🏢 *Empresa:* ${record.empresa}
👷 *Encarregados:* ${encarregados}
📋 *OS:* ${record.numeroOS}

⏰ *Saída da Base:* ${formatDateTime(record.deslocamentoInicio)}
📍 *GPS:* ${record.deslocamentoInicioLat ? `${record.deslocamentoInicioLat.toFixed(6)}, ${record.deslocamentoInicioLng.toFixed(6)}` : '---'}`;

} else if (eventType === 'end_travel') {
  emoji = '🏁';
  const duracao = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  message = `${emoji} *CHEGADA NO LOCAL*

📅 *Data:* ${record.dateStr}
📍 *Local:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}` : ''}
👥 *Equipe:* ${record.equipe}
📋 *OS:* ${record.numeroOS}

⏰ *Chegada:* ${formatDateTime(record.deslocamentoFim)}
⏱️ *Tempo de Deslocamento:* ${duracao}
📍 *GPS:* ${record.deslocamentoFimLat ? `${record.deslocamentoFimLat.toFixed(6)}, ${record.deslocamentoFimLng.toFixed(6)}` : '---'}`;

} else if (eventType === 'start_activity') {
  emoji = '🚀';
  const duracaoViagem = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  const duracaoCOI = calculateDuration(record.coiSolicitacao, record.coiAutorizacao);
  
  message = `${emoji} *INÍCIO DE ATIVIDADE*

📅 *Data:* ${record.dateStr}
📍 *Local:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}` : ''}
👥 *Equipe:* ${record.equipe}
🏢 *Empresa:* ${record.empresa}
👷 *Encarregados:* ${encarregados}
🔧 *Tipo:* ${record.tipoAtividade}
📋 *OS:* ${record.numeroOS}
📝 *Descrição:* ${record.descricao}

⏱️ *Tempos:*
• Deslocamento: ${duracaoViagem}
• COI: ${duracaoCOI}

⏰ *Início Atividade:* ${formatDateTime(record.atividadeInicio)}
📍 *GPS:* ${record.atividadeInicioLat ? `${record.atividadeInicioLat.toFixed(6)}, ${record.atividadeInicioLng.toFixed(6)}` : '---'}`;

} else if (eventType === 'end_activity') {
  emoji = '✅';
  const duracaoAtividade = calculateDuration(record.atividadeInicio, record.atividadeFim);
  const duracaoRetorno = calculateDuration(record.deslocamentoRetornoInicio, record.deslocamentoRetornoFim);
  
  message = `${emoji} *ATIVIDADE ENCERRADA*

📅 *Data:* ${record.dateStr}
📋 *OS:* ${record.numeroOS}
👥 *Equipe:* ${record.equipe}

⏱️ *Resumo de Tempos:*
• Atividade: ${duracaoAtividade}
• Retorno: ${duracaoRetorno}

⏰ *Horários:*
• Início: ${formatDateTime(record.atividadeInicio)}
• Fim: ${formatDateTime(record.atividadeFim)}
• Retorno: ${formatDateTime(record.deslocamentoRetornoFim)}

📝 *Observações:*
${record.observacoesGerais || 'Nenhuma observação registrada'}

🟢 Status: Encerrado`;
}

// Retornar dados formatados
return {
  json: {
    message: message,
    groupId: "SUBSTITUA_PELO_ID_DO_GRUPO", // Ex: 5562991234567-1234567890@g.us
    instance: "SUBSTITUA_PELO_NOME_DA_INSTANCIA" // Ex: minhaInstancia
  }
};
```

**⚠️ IMPORTANTE:** Substitua no código:
- `SUBSTITUA_PELO_ID_DO_GRUPO` → ID do seu grupo (ex: `5562991234567-1234567890@g.us`)
- `SUBSTITUA_PELO_NOME_DA_INSTANCIA` → Nome da sua instância Evolution API

### Passo 4: Adicionar HTTP Request Node (Evolution API)

1. Adicione node **"HTTP Request"**
2. Configure:
   - **Method**: POST
   - **URL**: `https://seu-evolution-api.com/message/sendText/{{ $json.instance }}`
   - **Authentication**: Header Auth
     - **Name**: `apikey`
     - **Value**: `SUA_API_KEY_AQUI`
   - **Body Content Type**: JSON
   - **Body**:
```json
{
  "number": "{{ $json.groupId }}",
  "text": "{{ $json.message }}"
}
```

### Passo 5: Salvar e Ativar

1. Clique em **"Save"**
2. Ative o workflow (toggle no canto superior direito)
3. Copie a URL do webhook

---

## 🔗 Parte 3: Configurar o App

1. Abra o arquivo: `/workspaces/app-equatorial/services/n8nService.ts`

2. Substitua a URL do webhook:
```typescript
const N8N_WEBHOOK_URL = 'https://seu-n8n.com/webhook/app-equatorial';
```

3. Faça commit e push:
```bash
git add services/n8nService.ts
git commit -m "feat: configurar webhook n8n"
git push
```

---

## ✅ Testar a Integração

1. Abra o app
2. Crie uma nova atividade
3. Clique em "Iniciar Deslocamento"
4. Verifique se a mensagem apareceu no grupo do WhatsApp
5. No n8n, verifique os logs de execução do workflow

---

## 🐛 Troubleshooting

### Mensagem não chegou no grupo?

1. **Verifique o n8n:**
   - Vá em "Executions" e veja se há erros
   - Verifique se o webhook foi acionado

2. **Verifique o Evolution API:**
   - Acesse o Swagger: `http://seu-evolution-api:8080/docs`
   - Teste enviar uma mensagem manualmente

3. **Verifique o ID do grupo:**
   - Use o endpoint `/group/fetchAllGroups`
   - Confirme que o ID está correto

4. **Verifique a API Key:**
   - Confirme que a chave está correta no HTTP Request node

### App não está enviando para n8n?

1. Abra o console do navegador (F12)
2. Procure por mensagens de erro relacionadas a "n8n"
3. Verifique se a URL do webhook está correta em `n8nService.ts`
4. Confirme que a URL não contém "seu-n8n.com" (placeholder)

---

## 📊 Exemplo de Fluxo Completo

```
┌─────────────┐
│   APP WEB   │
└──────┬──────┘
       │ POST
       ▼
┌─────────────┐
│   WEBHOOK   │ (n8n)
│   /webhook/ │
│ app-equat.. │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    CODE     │ (n8n)
│  Formatar   │
│  Mensagem   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│HTTP REQUEST │ (n8n)
│ Evolution   │
│     API     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  WHATSAPP   │
│    GRUPO    │
└─────────────┘
```

---

## 🎨 Customização

### Alterar formato da mensagem

Edite o código no **Code Node** do n8n para personalizar:
- Emojis
- Formatação
- Campos exibidos
- Ordem das informações

### Adicionar mais eventos

No app, chame `sendToN8n(record, 'nome_do_evento')` em qualquer momento e trate no n8n.

### Enviar para múltiplos grupos

Duplique o HTTP Request node no n8n e configure IDs diferentes.

---

## 📞 Suporte

Para dúvidas sobre:
- **Evolution API**: https://doc.evolution-api.com
- **n8n**: https://docs.n8n.io
- **App**: Verifique os logs do console

---

## ✨ Pronto!

Agora toda atividade registrada no app será automaticamente enviada para o grupo do WhatsApp! 🎉
