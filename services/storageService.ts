import { DailyRecord, User } from '../types';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const BASE_KEY = 'fieldteam_records';
const SESSION_KEY = 'eqtl_session';

const getActiveMatricula = (): string | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sessionUser = JSON.parse(raw);
    if (typeof sessionUser?.matricula === 'string' && sessionUser.matricula.trim()) {
      return sessionUser.matricula.trim();
    }

    if (typeof sessionUser?.name === 'string') {
      const name: string = sessionUser.name;
      const prefix = 'Colaborador ';
      if (name.startsWith(prefix)) {
        const inferred = name.slice(prefix.length).trim();
        return inferred || null;
      }
    }

    return null;
  } catch {
    return null;
  }
};

const getStorageKey = (): string => {
  const matricula = getActiveMatricula();
  return matricula ? `${BASE_KEY}_${matricula}` : BASE_KEY;
};

// --- Local Storage (Primary for Offline-First) ---

export const getRecords = (): DailyRecord[] => {
  try {
    const data = localStorage.getItem(getStorageKey());
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erro ao ler localStorage", e);
    return [];
  }
};

const saveToLocal = (records: DailyRecord[]) => {
  localStorage.setItem(getStorageKey(), JSON.stringify(records));
};

// --- Cloud Sync (Background) ---

const uploadToSupabase = async (record: DailyRecord) => {
  if (!isSupabaseConfigured() || !supabase) {
    console.warn('⚠️ Supabase não configurado ou não disponível');
    return false;
  }

  console.log('☁️ Iniciando upload para Supabase...', {
    id: record.id,
    localAtividade: record.localAtividade,
    encarregado1: record.encarregado1,
    encarregado2: record.encarregado2,
    encarregado3: record.encarregado3,
    encarregado4: record.encarregado4
  });

  try {
    const normalizeTimestamp = (value?: string, dateStr?: string): string | null => {
      if (!value) return null;
      if (value.includes('T') || value.includes('Z')) return value;
      if (/^\d{2}:\d{2}(:\d{2})?$/.test(value) && dateStr) {
        const time = value.length === 5 ? `${value}:00` : value;
        const iso = new Date(`${dateStr}T${time}`).toISOString();
        return iso;
      }
      return value;
    };

    const atividadeInicioValue = record.atividadeInicio || record.atividadeInicioManual;
    const atividadeFimValue = record.atividadeFim || record.atividadeFimManual;

    // ENVIO SIMPLIFICADO - apenas dados essenciais + JSON completo
    // Isso evita problemas com cache do Supabase desatualizado
    const { error } = await supabase
      .from('registros_diarios')
      .upsert({
        id: record.id,
        created_at: record.createdAt,
        data_registro: record.dateStr,
        status: record.status,
        responsavel: record.createdBy,

        // Campos mapeados para colunas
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
        deslocamento_inicio: normalizeTimestamp(record.deslocamentoInicio, record.dateStr),
        deslocamento_fim: normalizeTimestamp(record.deslocamentoFim, record.dateStr),
        atividade_inicio: normalizeTimestamp(atividadeInicioValue, record.dateStr),
        atividade_fim: normalizeTimestamp(atividadeFimValue, record.dateStr),
        deslocamento_retorno_inicio: normalizeTimestamp(record.deslocamentoRetornoInicio, record.dateStr),
        deslocamento_retorno_fim: normalizeTimestamp(record.deslocamentoRetornoFim, record.dateStr),
        abertura_os: normalizeTimestamp(record.aberturaOS, record.dateStr),
        liberacao_os: normalizeTimestamp(record.liberacaoOS, record.dateStr),

        // Observações e paralisação
        observacoes_gerais: record.observacoesGerais || null,
        houve_paralisacao: record.houveParalisacao ?? null,
        motivo_paralisacao: record.motivoParalisacao || null,
        tempo_paralisacao: record.tempoParalisacao || null,

        // COI
        coi_solicitacao: normalizeTimestamp(record.coiSolicitacao, record.dateStr),
        coi_autorizacao: normalizeTimestamp(record.coiAutorizacao, record.dateStr),

        // GPS
        deslocamento_inicio_lat: record.deslocamentoInicioLat ?? null,
        deslocamento_inicio_lng: record.deslocamentoInicioLng ?? null,
        deslocamento_inicio_accuracy: record.deslocamentoInicioAccuracy ?? null,
        deslocamento_fim_lat: record.deslocamentoFimLat ?? null,
        deslocamento_fim_lng: record.deslocamentoFimLng ?? null,
        deslocamento_fim_accuracy: record.deslocamentoFimAccuracy ?? null,
        atividade_inicio_lat: record.atividadeInicioLat ?? null,
        atividade_inicio_lng: record.atividadeInicioLng ?? null,
        atividade_inicio_accuracy: record.atividadeInicioAccuracy ?? null,

        // Retorno
        retorno_programacao: record.retornoProgramacao || null,
        justificativa_retorno: record.justificativaRetorno || null,

        // Full JSON for details - TODOS os dados estão aqui
        dados_completos: record
      });

    if (error) {
      console.error('❌ Supabase Error:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      return false;
    }
    console.log('✅ Upload para Supabase concluído com sucesso!');
    return true;
  } catch (err) {
    console.error('❌ Network Error:', err);
    return false;
  }
};

// --- Main Save Function ---

export const deleteRecord = async (id: string): Promise<boolean> => {
  try {
    console.log('🗑️ Iniciando delete do registro:', id);
    
    // Para ADMINs, busca de getAllCloudRecords também
    // Para colaboradores, busca de getRecords (local)
    let allRecords: DailyRecord[];
    const matricula = getActiveMatricula();
    
    if (matricula?.toUpperCase() === 'ADMIN' || !matricula) {
      // ADMIN: busca tudo da nuvem
      console.log('👤 Detectado como ADMIN, buscando de getAllCloudRecords');
      allRecords = await getAllCloudRecords();
    } else {
      // Colaborador: busca do localStorage
      console.log('👤 Colaborador detectado, buscando de getRecords');
      allRecords = getRecords();
    }
    
    console.log('📊 Total de registros antes:', allRecords.length);
    console.log('📋 IDs dos registros:', allRecords.map(r => r.id));
    
    const recordIndex = allRecords.findIndex(r => r.id === id);
    console.log('🔍 Índice do registro a deletar:', recordIndex);
    
    if (recordIndex === -1) {
      console.warn('⚠️ Registro não encontrado para deletar:', id);
      return false;
    }
    
    // Remove o registro
    const updated = allRecords.filter(r => r.id !== id);
    console.log('📊 Total de registros depois:', updated.length);
    
    // Salva localmente também
    saveToLocal(updated);
    console.log('✅ Registro deletado localmente:', id);
    
    // Verifica se foi salvo corretamente
    const verifyRecords = getRecords();
    console.log('🔍 Verificação local - Total de registros após delete:', verifyRecords.length);
    console.log('✅ Record foi removido localmente?', !verifyRecords.find(r => r.id === id));
    
    // Try to delete from cloud if online
    if (navigator.onLine && isSupabaseConfigured() && supabase) {
      try {
        const { error } = await supabase.from('registros_diarios').delete().eq('id', id);
        if (error) {
          console.error('❌ Erro ao deletar da nuvem:', error);
        } else {
          console.log('☁️ Registro deletado da nuvem:', id);
        }
      } catch (e) {
        console.error('❌ Erro ao deletar da nuvem (catch):', e);
      }
    } else {
      console.log('ℹ️ Offline ou Supabase não configurado');
    }
    
    return true;
  } catch (err) {
    console.error('❌ Erro ao deletar registro:', err);
    return false;
  }
};

export const getAllCloudRecords = async (): Promise<DailyRecord[]> => {
  if (!isSupabaseConfigured() || !supabase) return [];
  
  try {
    const matricula = getActiveMatricula();
    
    // Se for ADMIN, busca todos os registros
    if (matricula?.toUpperCase() === 'ADMIN') {
      const { data, error } = await supabase
        .from('registros_diarios')
        .select('*')
        .order('data_registro', { ascending: false });

      if (error) throw error;
      
      return (data || []).map(row => ({
        ...row.dados_completos,
        synced: true
      }));
    } else {
      // Se for colaborador, filtra apenas seus registros
      const { data, error } = await supabase
        .from('registros_diarios')
        .select('*')
        .eq('responsavel', matricula)
        .order('data_registro', { ascending: false });

      if (error) throw error;
      
      return (data || []).map(row => ({
        ...row.dados_completos,
        synced: true
      }));
    }
  } catch (err) {
    console.error('Erro ao buscar registros:', err);
    return [];
  }
};

export const saveRecord = async (record: DailyRecord, syncToCloud: boolean = false): Promise<void> => {
  console.log('💾 Salvando registro...', {
    id: record.id,
    status: record.status,
    localAtividade: record.localAtividade,
    online: navigator.onLine,
    supabaseConfigured: isSupabaseConfigured(),
    syncToCloud
  });
  
  const records = getRecords();
  const existingIndex = records.findIndex(r => r.id === record.id);
  
  // 1. Optimistic Update (Assume unsynced first)
  const recordToSave = { ...record, synced: false };
  
  if (existingIndex >= 0) {
    records[existingIndex] = recordToSave;
    console.log('📝 Atualizando registro existente no índice:', existingIndex);
  } else {
    records.push(recordToSave);
    console.log('📝 Adicionando novo registro');
  }
  
  // Save locally immediately so UI updates
  saveToLocal(records);
  console.log('✅ Salvo localmente');
  
  // 2. Try to sync to cloud ONLY if syncToCloud is true (sent to WhatsApp)
  if (syncToCloud && navigator.onLine) {
    console.log('🌐 Online - sincronizando com Supabase (enviado para WhatsApp)...');
    const success = await uploadToSupabase(recordToSave);
    if (success) {
      console.log('✅ Sincronizado com sucesso - marcando como synced');
      // If success, update local record to synced = true
      const updatedRecords = getRecords(); // Reload to be safe
      const idx = updatedRecords.findIndex(r => r.id === record.id);
      if (idx >= 0) {
        updatedRecords[idx].synced = true;
        saveToLocal(updatedRecords);
        console.log('✅ Registro marcado como sincronizado');
      }
    } else {
      console.warn('⚠️ Falha ao sincronizar com Supabase');
    }
  } else if (syncToCloud && !navigator.onLine) {
    console.warn('⚠️ Offline - não é possível sincronizar agora (será sincronizado depois)');
  } else {
    console.log('ℹ️ Salvo apenas localmente (não sincronizado com Supabase)');
  }
};

export const getRecordById = (id: string): DailyRecord | undefined => {
  const records = getRecords();
  return records.find(r => r.id === id);
};

export const syncUserProfile = async (user: User) => {
  if (!isSupabaseConfigured() || !supabase || !user.matricula) return;

  try {
    await supabase
      .from('colaboradores')
      .upsert({
        matricula: user.matricula,
        nome_completo: user.fullName || user.name,
        empresa: user.company,
        updated_at: new Date().toISOString()
      }, { onConflict: 'matricula' });
  } catch (err) {
    console.error('Erro ao sincronizar perfil:', err);
  }
};

// Sync pending records when coming back online
export const syncPendingRecords = async (): Promise<number> => {
  if (!navigator.onLine) return 0;
  
  const records = getRecords();
  const pending = records.filter(r => !r.synced);
  
  if (pending.length === 0) return 0;
  
  let syncedCount = 0;
  for (const record of pending) {
    const success = await uploadToSupabase(record);
    if (success) {
      record.synced = true;
      syncedCount++;
    }
  }
  
  if (syncedCount > 0) {
    saveToLocal(records);
  }
  
  return syncedCount;
};

// Force re-sync ALL records to Supabase (for migration/updates)
export const forceResyncAllRecords = async (): Promise<{success: number, failed: number, total: number}> => {
  if (!navigator.onLine) {
    console.warn('⚠️ Sem conexão com a internet');
    return { success: 0, failed: 0, total: 0 };
  }
  
  if (!isSupabaseConfigured() || !supabase) {
    console.warn('⚠️ Supabase não configurado');
    return { success: 0, failed: 0, total: 0 };
  }
  
  const records = getRecords();
  const total = records.length;
  
  if (total === 0) {
    console.log('ℹ️ Nenhum registro local para sincronizar');
    return { success: 0, failed: 0, total: 0 };
  }
  
  console.log(`🔄 Iniciando re-sincronização de ${total} registros...`);
  
  let successCount = 0;
  let failedCount = 0;
  
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    console.log(`📤 Sincronizando registro ${i + 1}/${total} (ID: ${record.id})...`);
    
    const success = await uploadToSupabase(record);
    if (success) {
      record.synced = true;
      successCount++;
      console.log(`✅ Registro ${i + 1}/${total} sincronizado com sucesso`);
    } else {
      failedCount++;
      console.error(`❌ Falha ao sincronizar registro ${i + 1}/${total}`);
    }
    
    // Pequena pausa para não sobrecarregar o servidor
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Salva o estado atualizado
  saveToLocal(records);
  
  console.log(`
  ✅ Re-sincronização concluída!
  📊 Total: ${total}
  ✅ Sucesso: ${successCount}
  ❌ Falhas: ${failedCount}
  `);
  
  return { success: successCount, failed: failedCount, total };
};