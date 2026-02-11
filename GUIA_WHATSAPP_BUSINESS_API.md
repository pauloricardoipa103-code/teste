# 📱 Guia: WhatsApp Business API via Facebook Business

## 🎯 Configuração Oficial do WhatsApp Business API

### Passo 1: Criar/Acessar Conta Meta Business (5 min)

1. **Acesse**: https://business.facebook.com/
2. **Faça login** com sua conta Facebook
3. Se não tiver conta Business:
   - Clique em **"Criar Conta"**
   - Preencha:
     - Nome da empresa: `EQUATORIAL ENERGIA` (ou o nome da sua empresa)
     - Seu nome completo
     - Email corporativo
   - Clique em **"Avançar"**

### Passo 2: Adicionar WhatsApp Business (10 min)

1. No painel do Meta Business Manager:
   - Menu lateral → **"Contas"** → **"Contas do WhatsApp"**
   - Ou acesse direto: https://business.facebook.com/wa/manage/home/

2. Clique em **"Adicionar"** ou **"Começar"**

3. Escolha uma opção:
   - **Opção A**: "Usar um número de telefone novo" (recomendado para empresas)
   - **Opção B**: "Migrar número existente" (se já tem WhatsApp Business)

4. Preencha as informações:
   - Nome de exibição: `Equatorial Campo`
   - Categoria: `Serviços de Utilidade Pública` ou `Serviços Empresariais`
   - Descrição: `Sistema de gestão de equipes de campo`

5. **Verificar número de telefone**:
   - Insira o número (formato: +55 62 9 XXXX-XXXX)
   - Você receberá um SMS com código de verificação
   - Digite o código

### Passo 3: Configurar WhatsApp Business Account (5 min)

1. Após verificação, você verá o painel do WhatsApp Business
2. No menu lateral, vá em **"Configurações da API"** ou **"API Setup"**
3. Anote:
   - **Phone Number ID** (ID do número de telefone)
   - **WhatsApp Business Account ID** (ID da conta)

### Passo 4: Criar Token de Acesso (5 min)

1. No Meta Business Manager:
   - Menu → **"Configurações do Sistema"** → **"Usuários do Sistema"**
   - Clique em **"Adicionar"**
   - Nome: `Equatorial App Integration`
   - Selecione a função: **"Administrador"**

2. Vá em **"Gerar Token"**:
   - Selecione o app (se não tiver, crie um)
   - Permissões necessárias:
     - ✅ `whatsapp_business_messaging`
     - ✅ `whatsapp_business_management`
   - Copie o **Token de Acesso** (guarde com segurança!)

### Passo 5: Configurar Webhook (10 min)

1. No painel do WhatsApp Business:
   - Vá em **"Configuração"** → **"Webhooks"**
   - Clique em **"Editar"**

2. Configure:
   - **URL do Callback**: `https://seu-n8n.com/webhook/whatsapp-events`
   - **Token de Verificação**: crie um token aleatório (ex: `equatorial_webhook_2026`)
   - Campos para assinar:
     - ✅ `messages`
     - ✅ `message_status`

3. **Copie o Token de Verificação** (você vai usar no n8n)

### Passo 6: Enviar Mensagens de Template (Importante!)

⚠️ **WhatsApp Business API só envia mensagens iniciadas pela empresa via TEMPLATES aprovados**

1. No painel, vá em **"Modelos de Mensagem"** ou **"Message Templates"**
2. Clique em **"Criar Modelo"**

**Template 1: Início de Deslocamento**
```
Nome: inicio_deslocamento
Categoria: Utility
Idioma: Portuguese (BR)

Cabeçalho: 🚗 Início de Deslocamento

Corpo:
*Data:* {{1}}
*Destino:* {{2}}
*Equipe:* {{3}}
*OS:* {{4}}
*Saída:* {{5}}
```

**Template 2: Chegada no Local**
```
Nome: chegada_local
Categoria: Utility
Idioma: Portuguese (BR)

Cabeçalho: 🏁 Chegada no Local

Corpo:
*Data:* {{1}}
*Local:* {{2}}
*Equipe:* {{3}}
*OS:* {{4}}
*Chegada:* {{5}}
*Tempo:* {{6}}
```

**Template 3: Início de Atividade**
```
Nome: inicio_atividade
Categoria: Utility
Idioma: Portuguese (BR)

Cabeçalho: 🚀 Início de Atividade

Corpo:
*Data:* {{1}}
*Local:* {{2}}
*Equipe:* {{3}}
*Tipo:* {{4}}
*OS:* {{5}}
*Início:* {{6}}
```

**Template 4: Atividade Encerrada**
```
Nome: atividade_encerrada
Categoria: Utility
Idioma: Portuguese (BR)

Cabeçalho: ✅ Atividade Encerrada

Corpo:
*Data:* {{1}}
*OS:* {{2}}
*Equipe:* {{3}}
*Duração:* {{4}}
*Status:* Concluído
```

4. Envie para **Aprovação do WhatsApp**
5. Aguarde aprovação (geralmente 24-48 horas)

### Passo 7: Adicionar Número ao Grupo (Método Alternativo)

Como a API oficial não envia direto para grupos, você tem 2 opções:

**Opção A: Enviar para Múltiplos Gestores**
- Cadastre os números de todos os gestores
- A API envia individualmente para cada um

**Opção B: Usar Bot Intermediário** (mais complexo)
- API envia para um número conectado
- Esse número tem WhatsApp Web conectado
- Bot reencaminha para o grupo

### Passo 8: Testar API

```bash
# Teste de envio de mensagem template
curl -X POST \
  "https://graph.facebook.com/v21.0/PHONE_NUMBER_ID/messages" \
  -H "Authorization: Bearer SEU_TOKEN_DE_ACESSO" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "5562991234567",
    "type": "template",
    "template": {
      "name": "inicio_deslocamento",
      "language": {
        "code": "pt_BR"
      },
      "components": [
        {
          "type": "body",
          "parameters": [
            {"type": "text", "text": "2026-01-15"},
            {"type": "text", "text": "TESTE LOCAL"},
            {"type": "text", "text": "Equipe 1"},
            {"type": "text", "text": "123456"},
            {"type": "text", "text": "08:00"}
          ]
        }
      ]
    }
  }'
```

---

## 📝 Informações para Anotar

```
Meta Business Manager:
- Business ID: _________________________________
- Nome da empresa: _________________________________

WhatsApp Business:
- Phone Number ID: _________________________________
- WhatsApp Business Account ID: _________________________________
- Número verificado: _________________________________

Tokens:
- Token de Acesso (Access Token): _________________________________
- Token de Verificação Webhook: _________________________________

Templates Aprovados:
- [ ] inicio_deslocamento
- [ ] chegada_local
- [ ] inicio_atividade
- [ ] atividade_encerrada
```

---

## 🔧 Configurar no App

Depois de ter tudo aprovado, atualize `constants.ts`:

```typescript
// WhatsApp Business API (Meta)
export const WHATSAPP_PHONE_NUMBER_ID = "123456789012345";
export const WHATSAPP_ACCESS_TOKEN = "seu_token_aqui";
export const WHATSAPP_BUSINESS_ACCOUNT_ID = "123456789012345";
```

---

## 🚨 Importante: Custos

A API oficial do WhatsApp tem custos:
- **1.000 primeiras conversas/mês**: GRÁTIS
- Após isso: aproximadamente R$ 0,15 por conversa

Para 100 pessoas enviando 4 mensagens/dia:
- 100 x 4 = 400 mensagens/dia
- ~12.000 mensagens/mês
- Custo estimado: R$ 0 (dentro do free tier) a R$ 100/mês

---

## ⏱️ Timeline Estimado

- ✅ Configuração inicial: 30 minutos
- ⏳ Aprovação de templates: 24-48 horas
- ✅ Integração com n8n: 15 minutos
- ✅ Testes: 10 minutos

**Total**: ~1 hora de trabalho + 1-2 dias de espera para aprovação

---

## 🆘 Problemas Comuns

### "Não consigo criar conta Business"
**Solução**: Use uma conta Facebook pessoal ativa há pelo menos 30 dias

### "Templates não foram aprovados"
**Solução**: Revise o texto para não ter saudações genéricas, seja específico e objetivo

### "Erro ao enviar mensagem"
**Solução**: Verifique se o template foi aprovado e se o token está correto

---

## ❓ Próximos Passos

Me avise quando você:
1. ✅ Criar a conta Meta Business
2. ✅ Adicionar o número WhatsApp
3. ✅ Criar os templates

Aí eu te ajudo a integrar com o n8n! 🚀
