# 📱 Configuração WhatsApp Grupo - Passo a Passo

## ✅ Checklist de Configuração

### Parte 1: Evolution API Cloud
- [ ] Criar conta em https://evolution-api.com
- [ ] Criar instância (nome: `equatorial-app`)
- [ ] Conectar WhatsApp escaneando QR Code
- [ ] Anotar API Key e URL da API
- [ ] Buscar grupos e copiar ID do grupo de gestores

### Parte 2: n8n Workflow
- [ ] Acessar seu n8n
- [ ] Criar novo workflow
- [ ] Adicionar node Webhook
- [ ] Copiar URL do webhook gerada
- [ ] Adicionar nodes de processamento
- [ ] Ativar workflow

### Parte 3: Configurar no App
- [ ] Atualizar constants.ts com as informações

---

## 🔧 Dados que você vai precisar anotar:

### Evolution API:
```
URL da API: ___________________________________
Nome da Instância: ___________________________________
API Key: ___________________________________
ID do Grupo WhatsApp: ___________________________________
```

### n8n:
```
URL do Webhook: ___________________________________
```

---

## 📝 Workflow n8n Completo

### Passo 1: Criar Workflow

1. Acesse seu n8n (ex: https://seu-n8n.com)
2. Clique em **"New Workflow"**
3. Nomeie: **"Equatorial → WhatsApp Grupo"**

### Passo 2: Node 1 - Webhook (Receber dados)

1. Adicione node **"Webhook"**
2. Configure:
   - **HTTP Method**: POST
   - **Path**: `equatorial-whatsapp`
   - **Authentication**: None
3. **Copie a URL gerada** (será algo como: `https://seu-n8n.com/webhook/equatorial-whatsapp`)

### Passo 3: Node 2 - Code (Formatar mensagem)

1. Adicione node **"Code"**
2. Conecte ao Webhook
3. Cole este código:

```javascript
// Receber dados do app
const data = $input.first().json;
const record = data.record;
const eventType = data.eventType;

// Formatar data/hora
const formatDateTime = (isoString) => {
  if (!isoString) return '---';
  return new Date(isoString).toLocaleString('pt-BR', { 
    hour: '2-digit', minute: '2-digit',
    day: '2-digit', month: '2-digit', year: 'numeric'
  });
};

// Calcular duração
const calculateDuration = (start, end) => {
  if (!start || !end) return '0h 0m';
  const diff = new Date(end).getTime() - new Date(start).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

// Encarregados
const encarregados = [
  record.encarregado1, record.encarregado2, 
  record.encarregado3, record.encarregado4
].filter(Boolean).join(', ');

// Montar mensagem
let message = '';

if (eventType === 'start_travel') {
  message = `🚗 *INÍCIO DE DESLOCAMENTO*

📅 Data: ${record.dateStr}
📍 Destino: ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 Equipamento: ${record.equipamentoAutomacao}\n` : ''}👥 Equipe: ${record.equipe}
🏢 Empresa: ${record.empresa}
👷 Encarregados: ${encarregados}
📋 OS: ${record.numeroOS}

⏰ Saída: ${formatDateTime(record.deslocamentoInicio)}
📍 GPS: ${record.deslocamentoInicioLat?.toFixed(6)}, ${record.deslocamentoInicioLng?.toFixed(6)}`;

} else if (eventType === 'end_travel') {
  const duracao = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  message = `🏁 *CHEGADA NO LOCAL*

📅 Data: ${record.dateStr}
📍 Local: ${record.localAtividade}
👥 Equipe: ${record.equipe}
📋 OS: ${record.numeroOS}

⏰ Chegada: ${formatDateTime(record.deslocamentoFim)}
⏱️ Tempo de Deslocamento: ${duracao}
📍 GPS: ${record.deslocamentoFimLat?.toFixed(6)}, ${record.deslocamentoFimLng?.toFixed(6)}`;

} else if (eventType === 'start_activity') {
  const duracaoViagem = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  const duracaoCOI = calculateDuration(record.coiSolicitacao, record.coiAutorizacao);
  
  message = `🚀 *INÍCIO DE ATIVIDADE*

📅 Data: ${record.dateStr}
📍 Local: ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 Equipamento: ${record.equipamentoAutomacao}\n` : ''}👥 Equipe: ${record.equipe}
👷 Encarregados: ${encarregados}
🔧 Tipo: ${record.tipoAtividade}
📋 OS: ${record.numeroOS}
📝 Descrição: ${record.descricao}

⏱️ Tempos:
• Deslocamento: ${duracaoViagem}
• COI: ${duracaoCOI}

⏰ Início: ${formatDateTime(record.atividadeInicio)}
📍 GPS: ${record.atividadeInicioLat?.toFixed(6)}, ${record.atividadeInicioLng?.toFixed(6)}

📎 APR: ${record.aprCloudUrl || 'Sem anexo'}`;

} else if (eventType === 'end_activity') {
  const duracaoAtividade = calculateDuration(record.atividadeInicio, record.atividadeFim);
  const duracaoRetorno = calculateDuration(record.deslocamentoRetornoInicio, record.deslocamentoRetornoFim);
  
  message = `✅ *ATIVIDADE ENCERRADA*

📅 Data: ${record.dateStr}
📋 OS: ${record.numeroOS}
👥 Equipe: ${record.equipe}

⏱️ Resumo:
• Atividade: ${duracaoAtividade}
• Retorno: ${duracaoRetorno}

⏰ Horários:
• Início: ${formatDateTime(record.atividadeInicio)}
• Fim: ${formatDateTime(record.atividadeFim)}
• Base: ${formatDateTime(record.deslocamentoRetornoFim)}

📝 Obs: ${record.observacoesGerais || 'Nenhuma'}

🟢 Status: Encerrado`;
}

return {
  text: message
};
```

### Passo 4: Node 3 - HTTP Request (Enviar para Evolution API)

1. Adicione node **"HTTP Request"**
2. Conecte ao Code
3. Configure:
   - **Method**: POST
   - **URL**: `https://api.evolution-api.com/message/sendText/SUA_INSTANCIA`
     - Substitua `SUA_INSTANCIA` pelo nome da sua instância
   - **Authentication**: Generic Credential Type
     - **Header Auth**
     - Nome: `apikey`
     - Valor: `SUA_API_KEY` (da Evolution API)
   - **Body Content Type**: JSON
   - **Specify Body**: Using JSON
   - **JSON**:
```json
{
  "number": "ID_DO_GRUPO_AQUI",
  "text": "={{ $json.text }}"
}
```

### Passo 5: Ativar Workflow

1. Clique no toggle **"Inactive"** → **"Active"**
2. **Copie a URL do webhook** (do Node 1)
3. Teste enviando um POST para a URL

### Passo 6: Testar

Use o Postman ou curl para testar:

```bash
curl -X POST https://seu-n8n.com/webhook/equatorial-whatsapp \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "start_travel",
    "record": {
      "dateStr": "2026-01-15",
      "localAtividade": "TESTE",
      "equipe": "Equipe 1",
      "empresa": "EQUATORIAL",
      "encarregado1": "João Silva",
      "numeroOS": "123456",
      "deslocamentoInicio": "2026-01-15T08:00:00.000Z"
    }
  }'
```

---

## 🔗 Integrar com o App

Depois de ter o webhook funcionando, atualize o arquivo `constants.ts`:

```typescript
export const N8N_WEBHOOK_URL = "https://seu-n8n.com/webhook/equatorial-whatsapp";
```

Pronto! O app vai enviar automaticamente para o grupo do WhatsApp.

---

## ❓ Problemas Comuns

### Mensagem não chegou no grupo
- Verifique se o WhatsApp está conectado na Evolution API
- Confirme se o ID do grupo está correto
- Teste enviando mensagem manual pela Evolution API

### Erro 401 no n8n
- Verifique se a API Key está correta
- Confirme se adicionou o header `apikey` no HTTP Request

### Erro 404
- Confirme se o nome da instância está correto na URL
- Verifique se a Evolution API está ativa

---

## 📞 Suporte

Se precisar de ajuda:
- Evolution API: https://evolution-api.com/docs
- n8n: https://docs.n8n.io
