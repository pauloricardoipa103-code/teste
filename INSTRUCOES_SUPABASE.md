# Instruções para Adicionar Colunas no Supabase

## Problema Identificado
Os campos `encarregado2`, `encarregado3`, `encarregado4` e outros campos importantes não estavam sendo salvos no Supabase porque as colunas correspondentes não existiam na tabela `registros_diarios`.

## Solução Implementada

### 1. Código Atualizado ✅
O código do aplicativo (`storageService.ts`) foi atualizado para enviar todos os campos para o Supabase:
- ✅ encarregado1, encarregado2, encarregado3, encarregado4
- ✅ disponibilidade
- ✅ ordem_sap
- ✅ descricao
- ✅ equipamento_automacao
- ✅ retorno_programacao
- ✅ justificativa_retorno

### 2. Próximo Passo: Adicionar Colunas no Supabase

**IMPORTANTE:** Você precisa executar o script SQL no Supabase para adicionar as colunas faltantes na tabela.

## Como Executar o Script SQL no Supabase

1. **Acesse o Supabase Dashboard:**
   - URL: https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/sql/new

2. **Abra o arquivo `supabase-migration.sql`** que está na raiz do projeto

3. **Copie todo o conteúdo do arquivo SQL**

4. **Cole no Editor SQL do Supabase**

5. **Clique em "Run"** (ou pressione Ctrl+Enter)

6. **Verifique as mensagens** - você deverá ver notificações como:
   ```
   Coluna encarregado2 adicionada
   Coluna encarregado3 adicionada
   Coluna encarregado4 adicionada
   ...
   ```

## Após Executar o Script

Depois de executar o script SQL no Supabase:

1. ✅ As colunas estarão criadas na tabela
2. ✅ O aplicativo já está configurado para enviar os dados
3. ✅ Novos registros criados incluirão TODOS os campos
4. ✅ Registros existentes podem ser re-salvos para atualizar no Supabase

## Verificar se Funcionou

1. Crie um novo registro no aplicativo com múltiplos encarregados
2. Acesse o Supabase: https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/editor/17482?schema=public
3. Verifique se as novas colunas aparecem e se os dados estão sendo salvos

## Alternativa: Script SQL Simplificado

Se preferir, você também pode executar este script mais simples:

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

## Observação Importante

⚠️ **O script SQL é seguro** - ele verifica se as colunas já existem antes de tentar criá-las, então pode ser executado múltiplas vezes sem problemas.
