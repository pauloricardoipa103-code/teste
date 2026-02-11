import { DailyRecord } from '../types';

export const exportRecordsToExcel = (records: DailyRecord[]) => {
  if (!records || records.length === 0) {
    alert("Não há registros para exportar.");
    return;
  }

  // 1. Define Headers
  const headers = [
    "ID",
    "Data Registro",
    "Status",
    "Responsável",
    "Local Atividade",
    "Equipe",
    "Empresa",
    "Encarregados",
    "Tipo Atividade",
    "Número OS",
    "Descrição",
    "Disponibilidade",
    "Links APR (Fotos)",
    "Obs Início",
    "Deslocamento Início",
    "Deslocamento Fim (Chegada)",
    "GPS Chegada (Lat)",
    "GPS Chegada (Lng)",
    "GPS Chegada (±m)",
    "Abertura COI",
    "Autorização COI",
    "Início Atividade",
    "Fim Atividade",
    "Obs Fim",
    "Início Retorno",
    "Fim Retorno",
    "Retorno Programação",
    "Justificativa",
    "Observações Gerais"
  ];

  // 2. Helper to escape CSV values
  const escapeValue = (val: any) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""').replace(/\n/g, ' ');
    return `"${str}"`;
  };

  const formatTime = (isoStr?: string) => {
    if (!isoStr) return '';
    try {
      return new Date(isoStr).toLocaleTimeString('pt-BR');
    } catch {
      return '';
    }
  };

  // 3. Map Data to Rows
  const csvRows = [
    headers.join(';'), // CSV Header using semicolon for better Excel compatibility in Brazil
    ...records.map(record => {
      // Collect APR Links
      const aprLinks = (record.aprs || [])
        .map(a => a.cloudUrl)
        .filter(Boolean)
        .join(' | ');

      const row = [
        record.id,
        record.dateStr,
        record.status,
        escapeValue(record.createdBy),
        escapeValue(record.localAtividade),
        escapeValue(record.equipe),
        escapeValue(record.empresa),
        escapeValue([record.encarregado1, record.encarregado2, record.encarregado3, record.encarregado4].filter(Boolean).join(', ')),
        escapeValue(record.tipoAtividade),
        escapeValue(record.numeroOS),
        escapeValue(record.descricao),
        escapeValue(record.disponibilidade),
        escapeValue(aprLinks || record.aprCloudUrl),
        escapeValue(record.obsInicio),
        formatTime(record.deslocamentoInicio),
        formatTime(record.deslocamentoFim),
        typeof record.deslocamentoFimLat === 'number' ? record.deslocamentoFimLat.toFixed(6) : '',
        typeof record.deslocamentoFimLng === 'number' ? record.deslocamentoFimLng.toFixed(6) : '',
        typeof record.deslocamentoFimAccuracy === 'number' ? Math.round(record.deslocamentoFimAccuracy).toString() : '',
        formatTime(record.coiSolicitacao),
        formatTime(record.coiAutorizacao),
        formatTime(record.atividadeInicio),
        formatTime(record.atividadeFim),
        escapeValue(record.obsFim),
        formatTime(record.deslocamentoRetornoInicio),
        formatTime(record.deslocamentoRetornoFim),
        escapeValue(record.retornoProgramacao),
        escapeValue(record.justificativaRetorno),
        escapeValue(record.observacoesGerais)
      ];
      return row.join(';');
    })
  ];

  // 4. Create Blob and Download with BOM for UTF-8 Excel support
  const csvString = '\ufeff' + csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `relatorio_geral_campo_${new Date().toISOString().slice(0,10)}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Mantendo exportToCSV para compatibilidade se necessário
export const exportToCSV = exportRecordsToExcel;
