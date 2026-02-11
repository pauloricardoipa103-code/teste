# 🔄 Como Sincronizar Dados Anteriores para o Supabase

## ✅ Passos Simples

### 1️⃣ Execute o Script SQL no Supabase (PRIMEIRO!)

Antes de sincronizar, você precisa adicionar as colunas no banco:

1. Acesse: https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/sql/new

2. Cole e execute:
```sql
ALTER TABLE public.registros_diarios 
  ADD COLUMN IF NOT EXISTS encarregado2 TEXT,
  ADD COLUMN IF NOT EXISTS encarregado3 TEXT,
  ADD COLUMN IF NOT EXISTS encarregado4 TEXT,
  ADD COLUMN IF NOT EXISTS disponibilidade TEXT,
  ADD COLUMN IF NOT EXISTS ordem_sap TEXT,
  ADD COLUMN IF NOT EXISTS descricao TEXT,
  ADD COLUMN IF NOT EXISTS equipamento_automacao TEXT,
  ADD COLUMN IF NOT EXISTS retorno_programacao TEXT,
  ADD COLUMN IF NOT EXISTS justificativa_retorno TEXT;
```

### 2️⃣ Aguarde o Deploy Atualizar

O código já foi enviado para o GitHub e a Vercel está fazendo o deploy automaticamente. 

Aguarde cerca de 2-3 minutos e então recarregue o aplicativo (F5).

### 3️⃣ Execute a Sincronização no Aplicativo

Após o deploy estar completo:

1. **Faça login como ADMIN** no aplicativo
2. Na tela principal (Dashboard), você verá um novo botão roxo: **"RE-SINCRONIZAR TODOS PARA SUPABASE"**
3. Clique nesse botão
4. Confirme a ação quando solicitado
5. Aguarde... pode levar alguns minutos dependendo da quantidade de registros
6. Uma mensagem de sucesso aparecerá quando concluir

### 4️⃣ Verifique os Dados no Supabase

Acesse: https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/editor/17482?schema=public

Você verá TODOS os dados, incluindo:
- ✅ Todos os 4 encarregados
- ✅ Disponibilidade
- ✅ Ordem SAP
- ✅ Descrição
- ✅ Equipamento de Automação
- ✅ Retorno da Programação
- ✅ Justificativa

---

## 📊 Detalhes Técnicos

### O que a sincronização faz:

1. Busca TODOS os registros salvos localmente no navegador
2. Para cada registro, envia para o Supabase com TODOS os campos
3. Marca cada registro como "sincronizado" após o upload bem-sucedido
4. Mostra no console do navegador o progresso em tempo real

### Logs no Console:

Durante a sincronização, você pode abrir o Console do navegador (F12 > Console) e verá:

```
🔄 Iniciando re-sincronização de 150 registros...
📤 Sincronizando registro 1/150 (ID: abc123)...
✅ Registro 1/150 sincronizado com sucesso
📤 Sincronizando registro 2/150 (ID: def456)...
✅ Registro 2/150 sincronizado com sucesso
...
✅ Re-sincronização concluída!
📊 Total: 150
✅ Sucesso: 150
❌ Falhas: 0
```

### Segurança:

- ✅ Não deleta dados existentes
- ✅ Apenas adiciona/atualiza registros
- ✅ Pode ser executado múltiplas vezes sem problemas
- ✅ Se falhar no meio, você pode executar novamente

---

## ⚠️ Importante

- **Apenas ADMINs** veem o botão de re-sincronização
- **Mantenha a aba do navegador aberta** durante a sincronização
- **Não feche a aba** até ver a mensagem de conclusão
- Se tiver muitos registros (500+), pode levar 5-10 minutos

---

## 🆘 Problemas?

Se algo der errado:

1. Abra o Console do navegador (F12)
2. Copie as mensagens de erro
3. Me envie para análise

---

## ✨ Após a Sincronização

Uma vez completada, todos os dados anteriores estarão no Supabase e:

- ✅ Podem ser visualizados no dashboard do Supabase
- ✅ Podem ser exportados para Excel/CSV
- ✅ Estarão disponíveis para relatórios no Power BI
- ✅ Ficam salvos na nuvem com backup automático
