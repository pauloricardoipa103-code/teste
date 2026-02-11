# ✅ Checklist Rápido - WhatsApp Grupo

## 📋 Para Configurar em 10 Minutos

### Passo 1: Evolution API Cloud (5 min)
1. [ ] Acessar https://evolution-api.com
2. [ ] Criar conta e fazer login
3. [ ] Criar instância (nome sugerido: `equatorial-app`)
4. [ ] Escanear QR Code no WhatsApp do celular
5. [ ] Copiar e anotar:
   ```
   URL da API: _________________________________
   Nome da Instância: _________________________________
   API Key: _________________________________
   ```

### Passo 2: ID do Grupo WhatsApp (1 min)
1. [ ] No painel Evolution API → Groups
2. [ ] Clicar em "Fetch Groups"
3. [ ] Procurar o grupo de gestores
4. [ ] Copiar o ID (formato: 5562991234567-1234567890@g.us)
   ```
   ID do Grupo: _________________________________
   ```

### Passo 3: n8n Workflow (3 min)
1. [ ] Acessar seu n8n
2. [ ] Criar novo workflow: "Equatorial → WhatsApp"
3. [ ] Adicionar 3 nodes na ordem:

   **Node 1: Webhook**
   - HTTP Method: POST
   - Path: `equatorial-whatsapp`
   - Copiar URL gerada: _________________________________

   **Node 2: Code**
   - Copiar código do arquivo CONFIGURACAO_WHATSAPP_GRUPO.md (seção "Node 2")

   **Node 3: HTTP Request**
   - Method: POST
   - URL: `https://api.evolution-api.com/message/sendText/[SUA_INSTANCIA]`
   - Header Auth: `apikey` = `[SUA_API_KEY]`
   - Body JSON:
     ```json
     {
       "number": "[ID_DO_GRUPO]",
       "text": "={{ $json.text }}"
     }
     ```

4. [ ] Ativar workflow (toggle "Active")

### Passo 4: Configurar no App (1 min)
1. [ ] Abrir arquivo: `constants.ts`
2. [ ] Colar URL do webhook na linha `N8N_WEBHOOK_URL`
3. [ ] Fazer commit e deploy

### Passo 5: Testar! 🎉
1. [ ] Abrir app no celular
2. [ ] Criar novo registro
3. [ ] Iniciar deslocamento
4. [ ] Verificar se mensagem chegou no grupo WhatsApp

---

## 🆘 Precisa de Ajuda?

### Problema: Mensagem não chegou no grupo
**Solução:**
- Abra o console do navegador (F12)
- Procure por mensagens "✅ Mensagem enviada para WhatsApp Grupo"
- Se aparecer "ℹ️ WhatsApp Grupo não configurado", verifique constants.ts

### Problema: Evolution API desconectou
**Solução:**
- Acesse o painel da Evolution API
- Reconecte escaneando o QR Code novamente

### Problema: Erro 401 no n8n
**Solução:**
- Verifique se a API Key está correta
- Confirme se o header `apikey` está configurado no HTTP Request

---

## 📱 Teste Rápido (via curl)

```bash
curl -X POST https://seu-n8n.com/webhook/equatorial-whatsapp \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "start_travel",
    "timestamp": "2026-01-15T08:00:00.000Z",
    "record": {
      "dateStr": "2026-01-15",
      "localAtividade": "TESTE CONFIGURAÇÃO",
      "equipe": "Equipe Teste",
      "empresa": "EQUATORIAL",
      "encarregado1": "TESTE",
      "numeroOS": "000000",
      "deslocamentoInicio": "2026-01-15T08:00:00.000Z",
      "deslocamentoInicioLat": -15.123456,
      "deslocamentoInicioLng": -48.123456
    }
  }'
```

Se a mensagem chegou no grupo, **está tudo funcionando!** 🚀
