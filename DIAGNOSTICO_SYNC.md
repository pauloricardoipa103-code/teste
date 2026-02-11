# 🔍 Diagnóstico: Por que o registro não subiu para o Supabase?

## 📋 Checklist de Verificação

Siga estes passos para identificar o problema:

### 1️⃣ Aguardar o Deploy (2-3 minutos)

O código com logs foi enviado agora. Aguarde o deploy da Vercel terminar antes de testar.

### 2️⃣ Abrir o Console do Navegador

1. Abra o aplicativo
2. Pressione **F12** (ou Cmd+Option+I no Mac)
3. Vá na aba **"Console"**
4. **Limpe o console** (clique no ícone 🚫 ou pressione Ctrl+L)

### 3️⃣ Criar um Registro de Teste

1. Crie um novo registro ou edite um existente
2. Preencha os campos (especialmente os encarregados)
3. **Salve** o registro

### 4️⃣ Verificar os Logs

No console, você deverá ver mensagens como estas:

#### ✅ Se estiver funcionando:
```
💾 Salvando registro...
📝 Adicionando novo registro
✅ Salvo localmente
🌐 Online - tentando sincronizar com Supabase...
☁️ Iniciando upload para Supabase...
✅ Upload para Supabase concluído com sucesso!
✅ Sincronizado com sucesso - marcando como synced
✅ Registro marcado como sincronizado
```

#### ❌ Se houver erro:
```
💾 Salvando registro...
⚠️ Supabase não configurado ou não disponível
```
**OU**
```
❌ Supabase Error: ...
❌ Error details: ...
```

### 5️⃣ Cenários Possíveis

#### Cenário A: "Supabase não configurado"
**Problema:** As constantes do Supabase estão vazias
**Solução:** Verifique o arquivo `constants.ts`

#### Cenário B: Erro de coluna não encontrada
**Problema:** Alguma coluna não foi criada no banco
**Solução:** Execute novamente o script SQL

#### Cenário C: Erro de permissão
**Problema:** A política RLS do Supabase está bloqueando
**Solução:** Vou criar um script para verificar

#### Cenário D: Offline
**Problema:** Sem conexão com internet
**Solução:** Verifique sua conexão

---

## 🔧 Teste Manual no Console

Cole este código no console para testar manualmente:

```javascript
// Verificar configuração do Supabase
console.log('=== VERIFICAÇÃO DO SUPABASE ===');
console.log('URL:', 'https://zmwiwnnzpwekmrzqiqzk.supabase.co');
console.log('Key:', 'sb_publishable_vZPW1d7gZWl6S2lLefuSFQ_sODdQ3yj'.substring(0, 20) + '...');
console.log('Online:', navigator.onLine);

// Testar conexão
(async () => {
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    const supabase = createClient(
      'https://zmwiwnnzpwekmrzqiqzk.supabase.co',
      'sb_publishable_vZPW1d7gZWl6S2lLefuSFQ_sODdQ3yj'
    );
    
    console.log('✅ Cliente Supabase criado');
    
    // Testar inserção simples
    const testRecord = {
      id: 'test-' + Date.now(),
      created_at: new Date().toISOString(),
      data_registro: new Date().toISOString().split('T')[0],
      status: 'Rascunho',
      responsavel: 'TESTE',
      local_atividade: 'TESTE',
      equipe: 'TESTE',
      empresa: 'TESTE',
      numero_os: 'TESTE-001',
      tipo_atividade: 'TESTE',
      encarregado1: 'TESTE',
      dados_completos: {}
    };
    
    console.log('📤 Enviando registro de teste...');
    const { data, error } = await supabase
      .from('registros_diarios')
      .insert(testRecord);
    
    if (error) {
      console.error('❌ ERRO:', error);
      console.error('Detalhes:', JSON.stringify(error, null, 2));
    } else {
      console.log('✅ SUCESSO! Registro de teste inserido');
      console.log('Verifique no Supabase se apareceu um registro com ID:', testRecord.id);
    }
  } catch (err) {
    console.error('❌ Erro ao testar:', err);
  }
})();
```

---

## 📊 Verificar no Supabase

Após salvar um registro:

1. Acesse: https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/editor/17482?schema=public
2. Clique em **Refresh** (ícone de recarregar)
3. Verifique se o registro aparece
4. Se aparecer mas os campos estão NULL, o problema é outro

---

## 🚨 Problema Comum: Políticas RLS (Row Level Security)

Se o teste acima mostrar erro de permissão, pode ser que as políticas RLS estejam muito restritivas.

**Solução Rápida:** Execute no SQL do Supabase:

```sql
-- Ver políticas atuais
SELECT * FROM pg_policies WHERE tablename = 'registros_diarios';

-- Se necessário, criar política permissiva (CUIDADO: apenas para teste)
ALTER TABLE registros_diarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir inserção para todos"
ON registros_diarios
FOR INSERT
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Permitir leitura para todos"
ON registros_diarios
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Permitir atualização para todos"
ON registros_diarios
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);
```

---

## 📝 Me Envie os Resultados

Depois de seguir os passos acima, me envie:

1. **Print do console** com as mensagens
2. **Se houve erro**, copie a mensagem completa
3. **Resultado do teste manual** (se executou)

Com essas informações, posso identificar exatamente o que está acontecendo! 🔍
