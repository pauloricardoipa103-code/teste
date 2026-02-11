export enum RecordStatus {
  RASCUNHO = 'Rascunho',
  INICIADO = 'Iniciado', // Deslocamento iniciado
  EM_ANDAMENTO = 'Em Andamento', // Atividade iniciada
  ENCERRADO = 'Encerrado'
}

export interface AuditLog {
  timestamp: string;
  user: string;
  action: string;
  details?: string;
}

export interface AprFile {
  id: string;
  name: string;
  enviadoEm: string;
  cloudUrl?: string;
  cloudBucket?: string;
  cloudPath?: string;
}

export interface DailyRecord {
  id: string;
  createdAt: string;
  createdBy: string;
  dateStr: string; // YYYY-MM-DD
  status: RecordStatus;
  
  // Header Info
  localAtividade: string;
  equipamentoAutomacao?: string; // Campo para equipamento quando localAtividade é "EQUIPAMENTO AUTOMAÇÃO RD"
  equipe: string;
  empresa: string;
  encarregado1: string;
  encarregado2?: string;
  encarregado3?: string;
  encarregado4?: string;
  disponibilidade: string;
  tipoAtividade: string;
  numeroOS: string;
  ordemSAP?: string;
  descricao: string;
  
  // APR (Old fields for backward compatibility)
  aprArquivoNome?: string;
  aprEnviadoEm?: string;
  aprCloudUrl?: string;
  aprCloudBucket?: string;
  aprCloudPath?: string;

  // Multi-APR
  aprs?: AprFile[];

  // WhatsApp
  startWhatsAppPending?: boolean;
  endWhatsAppPending?: boolean;
  travelStartWhatsAppPending?: boolean;
  travelEndWhatsAppPending?: boolean;
  
  // Timestamps
  deslocamentoInicio?: string;
  deslocamentoFim?: string;

  // GPS (capturado na saída e chegada)
  deslocamentoInicioLat?: number;
  deslocamentoInicioLng?: number;
  deslocamentoInicioAccuracy?: number;

  deslocamentoFimLat?: number;
  deslocamentoFimLng?: number;
  deslocamentoFimAccuracy?: number;
  
  // COI
  coiSolicitacao?: string;
  coiAutorizacao?: string;

  atividadeInicio?: string;
  atividadeFim?: string;

  // GPS Atividade
  atividadeInicioLat?: number;
  atividadeInicioLng?: number;
  atividadeInicioAccuracy?: number;

  // Horários Manuais da Atividade
  atividadeInicioManual?: string;
  atividadeFimManual?: string;

  // Abertura e Liberação de OS
  aberturaOS?: string;
  liberacaoOS?: string;

  // Paralisação da Atividade
  houveParalisacao?: boolean;
  motivoParalisacao?: string;
  tempoParalisacao?: string;

  // Return Travel
  deslocamentoRetornoInicio?: string;
  deslocamentoRetornoFim?: string;
  
  // Observations
  obsInicio?: string;
  obsFim?: string;
  observacoesGerais?: string; // New field for daily report

  // Finalização (Retorno da Programação)
  retornoProgramacao?: string;
  justificativaRetorno?: string;
  
  // Sync Status
  synced?: boolean;

  // Audit
  logs: AuditLog[];
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'FORM' | 'REGISTER';

export interface User {
  name: string;
  matricula: string;
  role: 'ENCARREGADO' | 'ADMIN';
  fullName?: string;
  company?: string;
}