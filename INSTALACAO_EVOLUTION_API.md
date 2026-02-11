# 🚀 Instalação Evolution API (Self-Hosted)

Se você quer rodar a Evolution API no seu próprio servidor ao invés de usar a versão cloud.

## 📋 Requisitos

- Docker e Docker Compose instalados
- Porta 8080 disponível

## ⚡ Instalação Rápida (Docker)

### Passo 1: Criar docker-compose.yml

```yaml
version: '3.3'

services:
  evolution-api:
    container_name: evolution-api
    image: atendai/evolution-api:latest
    restart: always
    ports:
      - "8080:8080"
    environment:
      # Configurações básicas
      SERVER_URL: http://localhost:8080
      
      # Autenticação
      AUTHENTICATION_API_KEY: MUDE_ESTA_CHAVE_SECRETA
      
      # Database (opcional, mas recomendado)
      DATABASE_ENABLED: true
      DATABASE_PROVIDER: postgresql
      DATABASE_CONNECTION_URI: postgresql://user:password@postgres:5432/evolution
      
      # Logs
      LOG_LEVEL: ERROR,WARN,DEBUG,INFO,VERBOSE
      
    volumes:
      - evolution_data:/evolution/instances
      - evolution_store:/evolution/store

  postgres:
    container_name: evolution-postgres
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: evolution
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  evolution_data:
  evolution_store:
  postgres_data:
```

### Passo 2: Iniciar

```bash
docker-compose up -d
```

### Passo 3: Acessar

Abra no navegador: **http://localhost:8080**

Você verá a documentação da API (Swagger).

### Passo 4: Criar Instância via API

```bash
curl -X POST http://localhost:8080/instance/create \
  -H "Content-Type: application/json" \
  -H "apikey: MUDE_ESTA_CHAVE_SECRETA" \
  -d '{
    "instanceName": "equatorial-app",
    "token": "SUA_CHAVE_AQUI",
    "qrcode": true
  }'
```

### Passo 5: Conectar WhatsApp

1. A resposta vai retornar um QR Code em base64
2. Abra a imagem do QR Code
3. Escaneie com WhatsApp → Aparelhos Conectados

### Passo 6: Buscar Grupos

```bash
curl -X GET http://localhost:8080/group/fetchAllGroups/equatorial-app \
  -H "apikey: MUDE_ESTA_CHAVE_SECRETA"
```

---

## 🌐 Expor para Internet (Opcional)

Se quiser que o n8n acesse de fora, use **ngrok**:

```bash
ngrok http 8080
```

Copie a URL gerada (ex: `https://abc123.ngrok.io`)

---

## ⚙️ Configurações Importantes

No arquivo `.env` ou `docker-compose.yml`:

```bash
# API Key (troque por uma senha forte)
AUTHENTICATION_API_KEY=sua_chave_secreta_aqui

# URL pública (se usar ngrok)
SERVER_URL=https://abc123.ngrok.io

# Webhook para receber eventos
WEBHOOK_GLOBAL_ENABLED=true
WEBHOOK_GLOBAL_URL=https://seu-n8n.com/webhook/evolution-events
```

---

## 📝 Endpoints Importantes

- **Documentação**: http://localhost:8080/docs
- **Criar instância**: POST `/instance/create`
- **Conectar QR**: GET `/instance/connect/{instanceName}`
- **Listar grupos**: GET `/group/fetchAllGroups/{instanceName}`
- **Enviar mensagem**: POST `/message/sendText/{instanceName}`

---

## 🔗 Próximo Passo

Depois de ter a Evolution API rodando, volte para o arquivo **CONFIGURACAO_WHATSAPP_GRUPO.md** e continue na configuração do n8n.
