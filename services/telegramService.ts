import { DailyRecord } from '../types';
import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from '../constants';

/**
 * Formatar apenas hora (HH:MM)
 */
const formatTime = (timeString?: string) => {
  if (!timeString || timeString === '' || timeString === 'undefined') return '---';
  try {
    // Se já estiver no formato HH:MM, retorna direto
    if (timeString.match(/^\d{2}:\d{2}$/)) {
      return timeString;
    }
    // Se for ISO, converte
    const date = new Date(timeString);
    if (isNaN(date.getTime())) return '---';
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  } catch (e) {
    return '---';
  }
};

/**
 * Formatar data/hora para exibição
 */
const formatDateTime = (isoString?: string) => {
  if (!isoString || isoString === '' || isoString === 'undefined') return '---';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '---';
    return date.toLocaleString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  } catch (e) {
    return '---';
  }
};

/**
 * Criar datetime ISO a partir de time string (HH:MM) usando data de hoje
 */
const timeToDateTime = (timeString?: string): string | undefined => {
  if (!timeString) return undefined;
  try {
    // Se já for ISO, retorna
    if (timeString.includes('T') || timeString.includes('Z')) {
      return timeString;
    }
    // Se for HH:MM, cria datetime com data de hoje
    if (timeString.match(/^\d{2}:\d{2}$/)) {
      const today = new Date();
      const [hours, minutes] = timeString.split(':');
      today.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      return today.toISOString();
    }
    return timeString;
  } catch (e) {
    return undefined;
  }
};

/**
 * Calcular duração entre duas datas
 */
const calculateDuration = (start?: string, end?: string) => {
  if (!start || !end) return '0h 0m';
  
  // Converter para ISO se for time
  const startISO = timeToDateTime(start);
  const endISO = timeToDateTime(end);
  
  if (!startISO || !endISO) return '0h 0m';
  
  const diff = new Date(endISO).getTime() - new Date(startISO).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

/**
 * Enviar mensagem para o Telegram
 */
const sendTelegramMessage = async (message: string) => {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log('ℹ️ Telegram não configurado. Configure em constants.ts');
    return;
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'Markdown',
        }),
      }
    );

    if (!response.ok) {
      console.error('❌ Erro ao enviar mensagem para Telegram:', response.statusText);
    } else {
      console.log('✅ Mensagem enviada para Telegram com sucesso!');
    }
  } catch (error) {
    console.error('❌ Erro ao enviar para Telegram:', error);
  }
};

/**
 * Enviar notificação de início de deslocamento
 */
export const sendTelegramStartTravel = (record: DailyRecord) => {
  const encarregados = [
    record.encarregado1,
    record.encarregado2,
    record.encarregado3,
    record.encarregado4
  ].filter(Boolean).join(', ');

  const gpsInicio = record.deslocamentoInicioLat && record.deslocamentoInicioLng
    ? `${record.deslocamentoInicioLat.toFixed(6)}, ${record.deslocamentoInicioLng.toFixed(6)}`
    : '---';

  const message = `🚗 *INÍCIO DE DESLOCAMENTO*

📅 *Data:* ${record.dateStr}
📍 *Destino:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}\n` : ''}👥 *Equipe:* ${record.equipe}
🏢 *Empresa:* ${record.empresa}
👷 *Encarregados:* ${encarregados}
📋 *OS:* ${record.numeroOS}

⏰ *Saída:* ${formatDateTime(record.deslocamentoInicio)}
📍 *GPS:* ${gpsInicio}`;

  sendTelegramMessage(message);
};

/**
 * Enviar notificação de chegada no local
 */
export const sendTelegramEndTravel = (record: DailyRecord) => {
  const duracao = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  
  const gpsFim = record.deslocamentoFimLat && record.deslocamentoFimLng
    ? `${record.deslocamentoFimLat.toFixed(6)}, ${record.deslocamentoFimLng.toFixed(6)}`
    : '---';

  const message = `🏁 *CHEGADA NO LOCAL*

📅 *Data:* ${record.dateStr}
📍 *Local:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}\n` : ''}👥 *Equipe:* ${record.equipe}
📋 *OS:* ${record.numeroOS}

⏰ *Chegada:* ${formatDateTime(record.deslocamentoFim)}
⏱️ *Tempo de Deslocamento:* ${duracao}
📍 *GPS:* ${gpsFim}`;

  sendTelegramMessage(message);
};

/**
 * Enviar notificação de início de atividade
 */
export const sendTelegramStartActivity = (record: DailyRecord) => {
  const encarregadosList = [
    record.encarregado1,
    record.encarregado2,
    record.encarregado3,
    record.encarregado4
  ].filter(Boolean);
  
  const encarregados = encarregadosList.join(', ');
  const quantidadePessoas = encarregadosList.length;

  const duracaoViagem = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  const duracaoCOI = calculateDuration(record.coiSolicitacao, record.coiAutorizacao);

  const gpsAtividade = record.atividadeInicioLat && record.atividadeInicioLng
    ? `${record.atividadeInicioLat.toFixed(6)}, ${record.atividadeInicioLng.toFixed(6)}`
    : '---';

  const message = `🚀 *INÍCIO DE ATIVIDADE*

📅 *Data:* ${record.dateStr}
📍 *Local:* ${record.localAtividade}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}\n` : ''}🏢 *Empresa:* ${record.empresa || '---'}
👥 *Equipe:* ${record.equipe}
👷 *Encarregados:* ${encarregados}
👤 *Quantidade de Pessoas:* ${quantidadePessoas}
⚡ *Disponibilidade:* ${record.disponibilidade || '---'}
🔧 *Tipo:* ${record.tipoAtividade}
📋 *OS:* ${record.numeroOS}
📝 *Descrição:* ${record.descricao}

⏱️ *Tempos:*
• Deslocamento: ${duracaoViagem}
• COI: ${duracaoCOI}

⏰ *Início:* ${formatDateTime(record.atividadeInicio)}
📍 *GPS:* ${gpsAtividade}

${record.aprCloudUrl ? `📎 *APR:* ${record.aprCloudUrl}` : ''}`;

  sendTelegramMessage(message);
};

/**
 * Enviar notificação de encerramento de atividade
 */
export const sendTelegramEndActivity = (record: DailyRecord) => {
  // Priorizar horários manuais quando disponíveis
  const inicioAtividade = record.atividadeInicioManual || record.atividadeInicio;
  const fimAtividade = record.atividadeFimManual || record.atividadeFim;
  
  const duracaoAtividade = calculateDuration(inicioAtividade, fimAtividade);
  const duracaoRetorno = calculateDuration(record.deslocamentoRetornoInicio, record.deslocamentoRetornoFim);
  const duracaoAberturaOS = calculateDuration(record.aberturaOS, record.liberacaoOS);

  const message = `✅ *ATIVIDADE ENCERRADA*

📅 *Data:* ${record.dateStr}
� *Local:* ${record.localAtividade || '---'}
${record.equipamentoAutomacao ? `🔧 *Equipamento:* ${record.equipamentoAutomacao}\n` : ''}🏢 *Empresa:* ${record.empresa || '---'}
📋 *OS:* ${record.numeroOS}
👥 *Equipe:* ${record.equipe}

⏱️ *Resumo de Tempos:*
• Deslocamento Ida: ${calculateDuration(record.deslocamentoInicio, record.deslocamentoFim)}
• Abertura COI: ${calculateDuration(record.coiSolicitacao, record.coiAutorizacao)}
• Abertura OS: ${duracaoAberturaOS}
• Execução Atividade: ${duracaoAtividade}
• Deslocamento Retorno: ${duracaoRetorno}

📋 *Abertura de OS:*
• Início: ${formatTime(record.aberturaOS)}
• Fim (Liberação): ${formatTime(record.liberacaoOS)}

⏰ *Horários:*
• Início Atividade: ${formatTime(inicioAtividade)}
• Fim Atividade: ${formatTime(fimAtividade)}
• Início Retorno: ${formatTime(record.deslocamentoRetornoInicio)}
• Fim Retorno (Base): ${formatTime(record.deslocamentoRetornoFim)}

📋 *Retorno da Programação:*
• Status: ${record.retornoProgramacao || '---'}
${record.justificativaRetorno ? `• Justificativa: ${record.justificativaRetorno}` : ''}

⏸️ *Paralisação:*
${record.houveParalisacao ? `• Houve paralisação: SIM
• Motivo: ${record.motivoParalisacao || '---'}
• Tempo: ${record.tempoParalisacao || '---'}` : '• Houve paralisação: NÃO'}

${record.observacoesGerais ? `📝 *Obs:* ${record.observacoesGerais}

` : ''}🟢 *Status:* Concluído`;

  sendTelegramMessage(message);
};
