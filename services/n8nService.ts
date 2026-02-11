import { DailyRecord } from '../types';
import { N8N_WEBHOOK_URL } from '../constants';

// A URL do webhook do n8n é configurada em constants.ts
// Siga o guia em CONFIGURACAO_WHATSAPP_GRUPO.md

/**
 * Envia dados do registro para o n8n
 * O n8n irá processar e encaminhar para o grupo do WhatsApp
 */
export const sendToN8n = async (record: DailyRecord, eventType: 'start_travel' | 'end_travel' | 'start_activity' | 'end_activity') => {
  try {
    // Preparar dados para envio
    const payload = {
      eventType,
      timestamp: new Date().toISOString(),
      record: {
        id: record.id,
        dateStr: record.dateStr,
        status: record.status,
        localAtividade: record.localAtividade,
        equipamentoAutomacao: record.equipamentoAutomacao,
        equipe: record.equipe,
        empresa: record.empresa,
        encarregado1: record.encarregado1,
        encarregado2: record.encarregado2,
        encarregado3: record.encarregado3,
        encarregado4: record.encarregado4,
        disponibilidade: record.disponibilidade,
        tipoAtividade: record.tipoAtividade,
        numeroOS: record.numeroOS,
        ordemSAP: record.ordemSAP,
        descricao: record.descricao,
        
        // Timestamps
        deslocamentoInicio: record.deslocamentoInicio,
        deslocamentoFim: record.deslocamentoFim,
        atividadeInicio: record.atividadeInicio,
        atividadeFim: record.atividadeFim,
        
        // GPS
        deslocamentoInicioLat: record.deslocamentoInicioLat,
        deslocamentoInicioLng: record.deslocamentoInicioLng,
        deslocamentoFimLat: record.deslocamentoFimLat,
        deslocamentoFimLng: record.deslocamentoFimLng,
        atividadeInicioLat: record.atividadeInicioLat,
        atividadeInicioLng: record.atividadeInicioLng,
        
        // COI
        coiSolicitacao: record.coiSolicitacao,
        coiAutorizacao: record.coiAutorizacao,
        
        // APRs
        aprs: record.aprs,
        aprCloudUrl: record.aprCloudUrl,
        
        // Observações
        obsInicio: record.obsInicio,
        obsFim: record.obsFim,
      }
    };

    // Enviar para n8n (apenas se a URL estiver configurada)
    if (N8N_WEBHOOK_URL && N8N_WEBHOOK_URL.trim() !== '' && N8N_WEBHOOK_URL.startsWith('http')) {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error('❌ Erro ao enviar para WhatsApp Grupo (n8n):', response.statusText);
      } else {
        console.log('✅ Mensagem enviada para WhatsApp Grupo com sucesso!');
      }
    } else {
      console.log('ℹ️ WhatsApp Grupo não configurado. Configure N8N_WEBHOOK_URL em constants.ts');
    }
  } catch (error) {
    console.error('Erro ao enviar dados para n8n:', error);
  }
};

/**
 * Configura a URL do webhook do n8n
 * Chame esta função no início do app para configurar
 */
export const configureN8nWebhook = (webhookUrl: string) => {
  // Esta função pode ser usada para configurar dinamicamente
  // ou você pode simplesmente editar a constante N8N_WEBHOOK_URL acima
  console.log('Configure N8N_WEBHOOK_URL em services/n8nService.ts');
};
