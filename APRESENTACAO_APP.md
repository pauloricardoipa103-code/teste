---
marp: true
theme: default
paginate: true
backgroundColor: #fff
---

# App Equatorial
## Registro Diário de Atividades e Segurança
### Solução para Gestão de Equipes de Campo

---

# Objetivos do Aplicativo

- **Digitalização**: Eliminar o uso de formulários em papel.
- **Segurança**: Garantir a realização da APR (Análise Preliminar de Risco).
- **Monitoramento**: Acompanhar tempos de deslocamento e execução em tempo real.
- **Comunicação**: Automatizar avisos via WhatsApp para a base.
- **Auditoria**: Centralizar dados com geolocalização e logs de atividade.

---

# Guia Visual: Passo a Passo Operacional

### 1. Acesso e Identificação
- **Matrícula**: Identifica quem está operando o sistema.
- **Senha**: Garante a segurança dos dados.
- **Botão Entrar**: Valida as credenciais e carrega o perfil do encarregado.

### 2. Gestão de Atividades (Dashboard)
- **Novo Registro**: Inicia o fluxo de uma nova Ordem de Serviço.
- **KPIs de Progresso**: Monitoramento em tempo real de atividades abertas e fechadas.
- **Sincronização**: Ícones indicam se os dados já subiram para a nuvem.

### 3. Fluxo de Campo (Etapas Obrigatórias)
1. **Deslocamento**: Registro de saída e chegada com captura automática de **GPS**.
2. **Segurança (APR)**: Upload obrigatório da foto da Análise de Risco.
3. **Autorização (COI)**: Registro do aval do Centro de Operação.
4. **Execução**: Cronômetro de início e fim da atividade técnica.
5. **Comunicação**: Disparo automático de relatórios via **WhatsApp**.

---

# Fluxo Visual da Operação

```mermaid
sequenceDiagram
    participant E as Equipe de Campo
    participant A as Aplicativo
    participant C as COI / Base
    
    E->>A: Inicia Deslocamento
    A->>A: Captura GPS Chegada
    E->>A: Tira Foto da APR
    A->>C: Solicita Autorização
    C->>A: Autoriza OS
    A->>E: Libera Botão "Iniciar"
    E->>A: Inicia Atividade
    A->>C: Envia WhatsApp (Início)
    E->>A: Finaliza Atividade
    A->>C: Envia WhatsApp (Resumo Final)
```

---

# Recursos Técnicos Avançados

- **Modo Offline**: O app funciona sem internet. Os dados são salvos localmente e sincronizados automaticamente quando a conexão retorna.
- **Sincronização Cloud**: Integração com Supabase para armazenamento seguro e persistente.
- **Exportação de Dados**: Geração de relatórios em **CSV/Excel** para análise administrativa.
- **Log de Auditoria**: Cada ação (clique, upload, alteração) é registrada com timestamp e usuário.

---

# Benefícios para a Operação

- **Conformidade**: Garantia de que os protocolos de segurança foram seguidos.
- **Transparência**: Dados precisos sobre onde e quando as atividades ocorreram.
- **Agilidade**: Comunicação instantânea com a base operacional.
- **Histórico**: Facilidade de consulta a registros passados para auditorias ou medições.

---

# Obrigado!
## Dúvidas sobre o funcionamento?
