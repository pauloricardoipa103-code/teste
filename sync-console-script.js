// SCRIPT DE SINCRONIZAÇÃO FORÇADA
// Cole este código no console do navegador (F12) enquanto estiver no aplicativo

(async function sincronizarTodos() {
  console.log('🔄 =================================');
  console.log('🔄 SINCRONIZAÇÃO FORÇADA INICIADA');
  console.log('🔄 =================================\n');
  
  // 1. Verificar dados locais
  const sessionKey = 'eqtl_session';
  const sessionData = localStorage.getItem(sessionKey);
  
  if (!sessionData) {
    console.error('❌ Nenhuma sessão ativa encontrada');
    alert('❌ Faça login primeiro no aplicativo!');
    return;
  }
  
  const session = JSON.parse(sessionData);
  console.log('👤 Usuário logado:', session.name || session.matricula);
  
  // 2. Buscar registros locais
  const matricula = session.matricula;
  const storageKey = matricula ? `fieldteam_records_${matricula}` : 'fieldteam_records';
  const recordsData = localStorage.getItem(storageKey);
  
  if (!recordsData) {
    console.warn('⚠️ Nenhum registro local encontrado');
    alert('⚠️ Não há registros salvos localmente neste navegador');
    return;
  }
  
  const records = JSON.parse(recordsData);
  console.log(`📊 Total de registros encontrados: ${records.length}\n`);
  
  if (records.length === 0) {
    console.warn('⚠️ Lista de registros está vazia');
    alert('⚠️ Não há registros para sincronizar');
    return;
  }
  
  // 3. Verificar configuração Supabase
  const supabaseUrl = 'https://zmwiwnnzpwekmrzqiqzk.supabase.co';
  const supabaseKey = 'sb_publishable_vZPW1d7gZWl6S2lLefuSFQ_sODdQ3yj';
  
  // Importar Supabase client
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  console.log('☁️ Conectado ao Supabase\n');
  
  // 4. Sincronizar cada registro
  let successCount = 0;
  let failedCount = 0;
  
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const progress = `[${i + 1}/${records.length}]`;
    
    console.log(`📤 ${progress} Sincronizando registro ID: ${record.id}`);
    console.log(`   Local: ${record.localAtividade || 'N/A'}`);
    console.log(`   Data: ${record.dateStr}`);
    console.log(`   Encarregado1: ${record.encarregado1 || 'N/A'}`);
    console.log(`   Encarregado2: ${record.encarregado2 || 'N/A'}`);
    console.log(`   Encarregado3: ${record.encarregado3 || 'N/A'}`);
    console.log(`   Encarregado4: ${record.encarregado4 || 'N/A'}`);
    
    try {
      const { error } = await supabase
        .from('registros_diarios')
        .upsert({
          id: record.id,
          created_at: record.createdAt,
          data_registro: record.dateStr,
          status: record.status,
          responsavel: record.createdBy,
          
          // Mapped columns
          local_atividade: record.localAtividade,
          equipe: record.equipe,
          empresa: record.empresa,
          numero_os: record.numeroOS,
          tipo_atividade: record.tipoAtividade,
          
          // Encarregados
          encarregado1: record.encarregado1 || null,
          encarregado2: record.encarregado2 || null,
          encarregado3: record.encarregado3 || null,
          encarregado4: record.encarregado4 || null,
          
          // Outros campos
          disponibilidade: record.disponibilidade || null,
          ordem_sap: record.ordemSAP || null,
          descricao: record.descricao || null,
          equipamento_automacao: record.equipamentoAutomacao || null,
          
          // Horários
          deslocamento_inicio: record.deslocamentoInicio || null,
          deslocamento_fim: record.deslocamentoFim || null,
          atividade_inicio: record.atividadeInicio || null,
          atividade_fim: record.atividadeFim || null,
          deslocamento_retorno_inicio: record.deslocamentoRetornoInicio || null,
          deslocamento_retorno_fim: record.deslocamentoRetornoFim || null,
          
          // Retorno
          retorno_programacao: record.retornoProgramacao || null,
          justificativa_retorno: record.justificativaRetorno || null,
          
          // Full JSON
          dados_completos: record
        });
      
      if (error) {
        console.error(`   ❌ ERRO:`, error.message);
        failedCount++;
      } else {
        console.log(`   ✅ Sucesso!`);
        records[i].synced = true;
        successCount++;
      }
    } catch (err) {
      console.error(`   ❌ ERRO:`, err.message);
      failedCount++;
    }
    
    console.log('');
    
    // Pequena pausa para não sobrecarregar
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 5. Salvar estado atualizado
  localStorage.setItem(storageKey, JSON.stringify(records));
  
  // 6. Resumo final
  console.log('\n🎉 =================================');
  console.log('🎉 SINCRONIZAÇÃO CONCLUÍDA!');
  console.log('🎉 =================================');
  console.log(`📊 Total de registros: ${records.length}`);
  console.log(`✅ Sincronizados: ${successCount}`);
  console.log(`❌ Falhas: ${failedCount}`);
  console.log('🎉 =================================\n');
  
  alert(`✅ SINCRONIZAÇÃO CONCLUÍDA!\n\n📊 Total: ${records.length}\n✅ Sucesso: ${successCount}\n❌ Falhas: ${failedCount}\n\nRecarregue o Supabase para ver os dados!`);
  
  return { total: records.length, success: successCount, failed: failedCount };
})();
