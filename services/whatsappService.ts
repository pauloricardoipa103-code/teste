import { DailyRecord } from '../types';
import { WHATSAPP_NUMBER } from '../constants';
import { sendToN8n } from './n8nService';
import { 
  sendTelegramStartTravel,
  sendTelegramEndTravel,
  sendTelegramStartActivity,
  sendTelegramEndActivity
} from './telegramService';

const formatAprLinks = (record: DailyRecord): string => {
  const links: string[] = [];
  
  if (record.aprCloudUrl || record.aprArquivoNome) {
    links.push(record.aprCloudUrl || record.aprArquivoNome || '---');
  }

  if (record.aprs && record.aprs.length > 0) {
    record.aprs.forEach((apr) => {
      // Evitar duplicata se a legada já foi adicionada
      if (apr.cloudUrl !== record.aprCloudUrl || !record.aprCloudUrl) {
        links.push(apr.cloudUrl || apr.name);
      }
    });
  }

  return links.length > 0 ? links.join('\n') : '---';
};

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

const formatDateTime = (isoString?: string) => {
  if (!isoString) return '---';
  return new Date(isoString).toLocaleString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit'
  });
};

const timeToDateTime = (timeString?: string): string | undefined => {
  if (!timeString) return undefined;
  try {
    if (timeString.includes('T') || timeString.includes('Z')) {
      return timeString;
    }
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

const calculateDuration = (start?: string, end?: string) => {
  if (!start || !end) return '0h 0m';
  
  const startISO = timeToDateTime(start);
  const endISO = timeToDateTime(end);
  
  if (!startISO || !endISO) return '0h 0m';
  
  const diff = new Date(endISO).getTime() - new Date(startISO).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

const formatGpsArrival = (record: DailyRecord) => {
  const hasLat = typeof record.deslocamentoFimLat === 'number';
  const hasLng = typeof record.deslocamentoFimLng === 'number';
  if (!hasLat || !hasLng) return '---';

  const lat = record.deslocamentoFimLat!.toFixed(6);
  const lng = record.deslocamentoFimLng!.toFixed(6);
  const accuracy =
    typeof record.deslocamentoFimAccuracy === 'number'
      ? ` (±${Math.round(record.deslocamentoFimAccuracy)}m)`
      : '';

  return `Lat ${lat} / Lng ${lng}${accuracy}`;
};

const formatGpsStart = (record: DailyRecord) => {
  const hasLat = typeof record.deslocamentoInicioLat === 'number';
  const hasLng = typeof record.deslocamentoInicioLng === 'number';
  if (!hasLat || !hasLng) return '---';

  const lat = record.deslocamentoInicioLat!.toFixed(6);
  const lng = record.deslocamentoInicioLng!.toFixed(6);
  const accuracy =
    typeof record.deslocamentoInicioAccuracy === 'number'
      ? ` (±${Math.round(record.deslocamentoInicioAccuracy)}m)`
      : '';

  return `Lat ${lat} / Lng ${lng}${accuracy}`;
};

const formatGpsWorkStart = (record: DailyRecord) => {
  const hasLat = typeof record.atividadeInicioLat === 'number';
  const hasLng = typeof record.atividadeInicioLng === 'number';
  if (!hasLat || !hasLng) return '---';

  const lat = record.atividadeInicioLat!.toFixed(6);
  const lng = record.atividadeInicioLng!.toFixed(6);
  const accuracy =
    typeof record.atividadeInicioAccuracy === 'number'
      ? ` (±${Math.round(record.atividadeInicioAccuracy)}m)`
      : '';

  return `Lat ${lat} / Lng ${lng}${accuracy}`;
};

export const sendStartTravelMessage = (record: DailyRecord) => {
  const encarregados = [record.encarregado1, record.encarregado2, record.encarregado3, record.encarregado4]
    .filter(Boolean)
    .join('; ');

  const message = `*INÍCIO DE DESLOCAMENTO (SAÍDA)*

Data: ${record.dateStr}
*Destino: ${record.localAtividade || '---'}*
${record.equipamentoAutomacao ? `Equipamento: ${record.equipamentoAutomacao}\n` : ''}Equipe: ${record.equipe || '---'}
Empresa: ${record.empresa || '---'}
Encarregados: ${encarregados || '---'}
OS: ${record.numeroOS || '---'}

*Horário:*
Saída da Base: ${formatDateTime(record.deslocamentoInicio)}
GPS Saída: ${formatGpsStart(record)}
`;

  // Enviar para Telegram (sempre funciona)
  sendTelegramStartTravel(record);

  // Enviar para n8n (grupo do WhatsApp, se configurado)
  sendToN8n(record, 'start_travel');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  
  try {
    const newWindow = window.open(url, '_blank');
    
    // Verificar se o popup foi bloqueado
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      // Popup foi bloqueado pelo navegador
      console.warn('❌ Pop-up bloqueado! Tentando novamente...');
      alert('⚠️ O navegador bloqueou o WhatsApp!\n\nPor favor:\n1. Permita pop-ups neste site\n2. Clique novamente no botão');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Erro ao abrir WhatsApp:', error);
    alert('❌ Erro ao abrir WhatsApp. Verifique sua conexão e tente novamente.');
    return false;
  }
};

export const sendEndTravelMessage = (record: DailyRecord) => {
  const encarregados = [record.encarregado1, record.encarregado2, record.encarregado3, record.encarregado4]
    .filter(Boolean)
    .join('; ');

  const message = `*FIM DE DESLOCAMENTO (CHEGADA NO LOCAL)*

Data: ${record.dateStr}
*Local: ${record.localAtividade || '---'}*
${record.equipamentoAutomacao ? `Equipamento: ${record.equipamentoAutomacao}\n` : ''}Equipe: ${record.equipe || '---'}
Empresa: ${record.empresa || '---'}
Encarregados: ${encarregados || '---'}
OS: ${record.numeroOS || '---'}

*Horário:*
Chegada ao Local: ${formatDateTime(record.deslocamentoFim)}
GPS Chegada: ${formatGpsArrival(record)}
`;

  // Enviar para Telegram (sempre funciona)
  sendTelegramEndTravel(record);

  // Enviar para n8n (grupo do WhatsApp, se configurado)
  sendToN8n(record, 'end_travel');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  
  try {
    const newWindow = window.open(url, '_blank');
    
    // Verificar se o popup foi bloqueado
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      console.warn('❌ Pop-up bloqueado!');
      alert('⚠️ O navegador bloqueou o WhatsApp!\n\nPor favor:\n1. Permita pop-ups neste site\n2. Clique novamente no botão');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Erro ao abrir WhatsApp:', error);
    alert('❌ Erro ao abrir WhatsApp. Verifique sua conexão e tente novamente.');
    return false;
  }
};

export const sendStartActivityMessage = (record: DailyRecord) => {
  const encarregadosList = [record.encarregado1, record.encarregado2, record.encarregado3, record.encarregado4]
    .filter(Boolean);
  const encarregados = encarregadosList.join('; ');
  const quantidadePessoas = encarregadosList.length;

  const durationTravel = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  const durationCoi = calculateDuration(record.coiSolicitacao, record.coiAutorizacao);

  const message = `*INICIO DE ATIVIDADE*

Data: ${record.dateStr}
Local: ${record.localAtividade}
${record.equipamentoAutomacao ? `Equipamento: ${record.equipamentoAutomacao}\n` : ''}Empresa: ${record.empresa}
Equipe: ${record.equipe}
Encarregados: ${encarregados}
Quantidade de Pessoas: ${quantidadePessoas}
Disponibilidade: ${record.disponibilidade || '---'}
Tipo: ${record.tipoAtividade}
OS: ${record.numeroOS}
Descrição: ${record.descricao}

*Tempos:*
Deslocamento Ida: ${durationTravel}
Abertura COI: ${durationCoi}

*Horários:*
Deslocamento Início: ${formatDateTime(record.deslocamentoInicio)}
Deslocamento Fim: ${formatDateTime(record.deslocamentoFim)}
GPS Chegada: ${formatGpsArrival(record)}
Início Atividade: ${formatDateTime(record.atividadeInicio)}
GPS Início Atividade: ${formatGpsWorkStart(record)}

*Anexos APR:*
${formatAprLinks(record)}
`;

  // Enviar para Telegram (sempre funciona)
  sendTelegramStartActivity(record);

  // Enviar para n8n (grupo do WhatsApp, se configurado)
  sendToN8n(record, 'start_activity');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  
  try {
    const newWindow = window.open(url, '_blank');
    
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      console.warn('❌ Pop-up bloqueado!');
      alert('⚠️ O navegador bloqueou o WhatsApp!\n\nPor favor:\n1. Permita pop-ups neste site\n2. Clique novamente no botão');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Erro ao abrir WhatsApp:', error);
    alert('❌ Erro ao abrir WhatsApp. Verifique sua conexão e tente novamente.');
    return false;
  }
};

export const sendEndActivityMessage = (record: DailyRecord) => {
  // Priorizar horários manuais quando disponíveis
  const inicioAtividade = record.atividadeInicioManual || record.atividadeInicio;
  const fimAtividade = record.atividadeFimManual || record.atividadeFim;
  
  const durationTravel = calculateDuration(record.deslocamentoInicio, record.deslocamentoFim);
  const durationCoi = calculateDuration(record.coiSolicitacao, record.coiAutorizacao);
  const durationAberturaOS = calculateDuration(record.aberturaOS, record.liberacaoOS);
  const durationActivity = calculateDuration(inicioAtividade, fimAtividade);
  const durationReturn = calculateDuration(record.deslocamentoRetornoInicio, record.deslocamentoRetornoFim);

  const message = `*ENCERRAMENTO DE ATIVIDADE*

Data: ${record.dateStr}
Local: ${record.localAtividade || '---'}
${record.equipamentoAutomacao ? `Equipamento: ${record.equipamentoAutomacao}\n` : ''}Empresa: ${record.empresa || '---'}
OS: ${record.numeroOS}
Equipe: ${record.equipe}

*Abertura de OS:*
Início: ${formatTime(record.aberturaOS)}
Fim (Liberação): ${formatTime(record.liberacaoOS)}

*Resumo de Tempos:*
Deslocamento Ida: ${durationTravel}
Abertura COI: ${durationCoi}
Abertura OS: ${durationAberturaOS}
Execução Atividade: ${durationActivity}
Deslocamento Retorno: ${durationReturn}

*Horários:*
Início Atividade: ${formatTime(inicioAtividade)}
Fim Atividade: ${formatTime(fimAtividade)}
Início Retorno: ${formatTime(record.deslocamentoRetornoInicio)}
Fim Retorno: ${formatTime(record.deslocamentoRetornoFim)}

GPS Chegada: ${formatGpsArrival(record)}

*Retorno da Programação:*
Status: ${record.retornoProgramacao || '---'}
${record.justificativaRetorno ? `Justificativa: ${record.justificativaRetorno}` : ''}

*Paralisação da Atividade:*
${record.houveParalisacao ? `Houve paralisação: SIM
Motivo: ${record.motivoParalisacao || '---'}
Tempo: ${record.tempoParalisacao || '---'}` : 'Houve paralisação: NÃO'}

*Observações Finais / Relatório:*
${record.observacoesGerais || 'Nenhuma observação registrada.'}

*Anexos APR:*
${formatAprLinks(record)}

Status: Encerrado
`;

  // Enviar para Telegram (sempre funciona)
  sendTelegramEndActivity(record);

  // Enviar para n8n (grupo do WhatsApp, se configurado)
  sendToN8n(record, 'end_activity');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  
  try {
    const newWindow = window.open(url, '_blank');
    
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      console.warn('❌ Pop-up bloqueado!');
      alert('⚠️ O navegador bloqueou o WhatsApp!\n\nPor favor:\n1. Permita pop-ups neste site\n2. Clique novamente no botão');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Erro ao abrir WhatsApp:', error);
    alert('❌ Erro ao abrir WhatsApp. Verifique sua conexão e tente novamente.');
    return false;
  }
};