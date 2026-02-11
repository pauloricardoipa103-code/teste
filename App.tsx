import React, { useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import {
  RecordStatus, DailyRecord, ViewState, User
} from './types';
import * as Constants from './constants';
import * as FormUI from './components/FormComponents';
import * as StorageService from './services/storageService';
import * as AprStorageService from './services/aprStorageService';
import * as AprCloudService from './services/aprCloudService';
import * as WhatsAppService from './services/whatsappService';
import { isSupabaseConfigured } from './services/supabaseClient';
import {
  ArrowLeft, Camera, StopCircle, Check, FileCheck, Truck, Zap, Lock, User as UserIcon, MapPin, PhoneCall, Radio, Cloud, CloudOff, RefreshCw
} from 'lucide-react';

// --- Sub-components for Form Sections to keep file clean ---

const TravelSection = ({
  record,
  onAction,
  onUpdateField,
  readOnly
}: {
  record: DailyRecord,
  onAction: (type: 'START_TRAVEL' | 'END_TRAVEL') => void,
  onUpdateField: (field: keyof DailyRecord, value: any) => void,
  readOnly: boolean
}) => {
  const isTravelStarted = !!record.deslocamentoInicio;
  const isTravelEnded = !!record.deslocamentoFim;
  const hasArrivalLocation =
    typeof record.deslocamentoFimLat === 'number' &&
    typeof record.deslocamentoFimLng === 'number';

  const formatTimeForInput = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.getHours().toString().padStart(2, '0') + ':' +
      date.getMinutes().toString().padStart(2, '0');
  };

  const handleTimeChange = (field: 'deslocamentoInicio' | 'deslocamentoFim', val: string) => {
    if (!val) return;
    const [hours, minutes] = val.split(':');
    const existingValue = record[field];
    const date = existingValue ? new Date(existingValue as string) : new Date();
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    onUpdateField(field, date.toISOString());

    if (field === 'deslocamentoInicio' && record.status === RecordStatus.RASCUNHO) {
      onUpdateField('status', RecordStatus.INICIADO);
    }
  };

  return (
    <div className="bg-blue-50 rounded-xl border border-blue-100 p-5 mb-6 shadow-sm">
      <div className="flex items-center mb-4">
        <div className="bg-blue-100 p-2 rounded-full mr-3">
          <Truck className="w-5 h-5 text-blue-700" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-blue-900 leading-none">1. Deslocamento Ida</h3>
          <p className="text-xs text-blue-600 mt-1">Registre a saída da base e a chegada ao local.</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* Status Display */}
        <div className="grid grid-cols-2 gap-4 text-sm mb-2">
          <div className={`p-3 rounded-lg border ${isTravelStarted ? 'bg-white border-blue-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Início (Saída)</span>
            {readOnly ? (
              <span className="font-mono text-lg">
                {isTravelStarted ? new Date(record.deslocamentoInicio!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </span>
            ) : (
              <input
                type="time"
                className="w-full bg-transparent font-mono text-lg focus:outline-none border-b border-blue-100 focus:border-blue-500"
                value={formatTimeForInput(record.deslocamentoInicio)}
                onChange={(e) => handleTimeChange('deslocamentoInicio', e.target.value)}
              />
            )}
          </div>
          <div className={`p-3 rounded-lg border ${isTravelEnded ? 'bg-white border-blue-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Fim (Chegada)</span>
            {readOnly ? (
              <span className="font-mono text-lg">
                {isTravelEnded ? new Date(record.deslocamentoFim!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </span>
            ) : (
              <input
                type="time"
                className="w-full bg-transparent font-mono text-lg focus:outline-none border-b border-blue-100 focus:border-blue-500"
                value={formatTimeForInput(record.deslocamentoFim)}
                onChange={(e) => handleTimeChange('deslocamentoFim', e.target.value)}
              />
            )}
            {isTravelEnded && hasArrivalLocation && (
              <div className="mt-1 text-[10px] text-gray-600">
                Lat: {record.deslocamentoFimLat!.toFixed(6)} • Lng: {record.deslocamentoFimLng!.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ReturnSection = ({
  record,
  readOnly,
  onUpdateField
}: {
  record: DailyRecord,
  readOnly: boolean,
  onUpdateField: (field: keyof DailyRecord, value: any) => void
}) => {
  const isReturnStarted = !!record.deslocamentoRetornoInicio;
  const isReturnEnded = !!record.deslocamentoRetornoFim;

  const formatTimeForInput = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.getHours().toString().padStart(2, '0') + ':' +
      date.getMinutes().toString().padStart(2, '0');
  };

  const handleTimeChange = (field: 'deslocamentoRetornoInicio' | 'deslocamentoRetornoFim', val: string) => {
    if (!val) return;
    const [hours, minutes] = val.split(':');
    const existingValue = record[field];
    const date = existingValue ? new Date(existingValue as string) : new Date();
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    onUpdateField(field, date.toISOString());
  };

  // This section is mainly for display, actions are in the footer
  if (!isReturnStarted) return null;

  return (
    <div className="bg-purple-50 rounded-xl border border-purple-100 p-5 mb-6 shadow-sm animate-fade-in mt-6">
      <div className="flex items-center mb-4">
        <div className="bg-purple-100 p-2 rounded-full mr-3">
          <Truck className="w-5 h-5 text-purple-700 transform scale-x-[-1]" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-purple-900 leading-none">7. Deslocamento Retorno</h3>
          <p className="text-xs text-purple-600 mt-1">Retorno para a base.</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm mb-2">
          <div className={`p-3 rounded-lg border ${isReturnStarted ? 'bg-white border-purple-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Início (Retorno)</span>
            {readOnly ? (
              <span className="font-mono text-lg">
                {isReturnStarted ? new Date(record.deslocamentoRetornoInicio!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </span>
            ) : (
              <input
                type="time"
                className="w-full bg-transparent font-mono text-lg focus:outline-none border-b border-purple-100 focus:border-purple-500"
                value={formatTimeForInput(record.deslocamentoRetornoInicio)}
                onChange={(e) => handleTimeChange('deslocamentoRetornoInicio', e.target.value)}
              />
            )}
          </div>
          <div className={`p-3 rounded-lg border ${isReturnEnded ? 'bg-white border-purple-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Fim (Base)</span>
            {readOnly ? (
              <span className="font-mono text-lg">
                {isReturnEnded ? new Date(record.deslocamentoRetornoFim!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </span>
            ) : (
              <input
                type="time"
                className="w-full bg-transparent font-mono text-lg focus:outline-none border-b border-purple-100 focus:border-purple-500"
                value={formatTimeForInput(record.deslocamentoRetornoFim)}
                onChange={(e) => handleTimeChange('deslocamentoRetornoFim', e.target.value)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CoiSection = ({
  record,
  onAction,
  readOnly
}: {
  record: DailyRecord,
  onAction: (type: 'SOLICITAR_COI' | 'AUTORIZAR_COI') => void,
  readOnly: boolean
}) => {
  const isRequested = !!record.coiSolicitacao;
  const isAuthorized = !!record.coiAutorizacao;

  return (
    <div className="bg-orange-50 rounded-xl border border-orange-100 p-5 mb-6 shadow-sm">
      <div className="flex items-center mb-4">
        <div className="bg-orange-100 p-2 rounded-full mr-3">
          <PhoneCall className="w-5 h-5 text-orange-700" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-orange-900 leading-none">2. Liberação COI</h3>
          <p className="text-xs text-orange-600 mt-1">Controle de abertura e autorização de OS.</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* Status Display */}
        <div className="grid grid-cols-2 gap-4 text-sm mb-2">
          <div className={`p-3 rounded-lg border ${isRequested ? 'bg-white border-orange-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Solicitação</span>
            <span className="font-mono text-lg">
              {isRequested ? new Date(record.coiSolicitacao!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
            </span>
          </div>
          <div className={`p-3 rounded-lg border ${isAuthorized ? 'bg-white border-green-200 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            <span className="block text-xs font-bold uppercase mb-1">Autorização</span>
            <span className="font-mono text-lg">
              {isAuthorized ? new Date(record.coiAutorizacao!).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const APRSection = ({
  record,
  onUpload,
  onView,
  onDelete,
  readOnly
}: {
  record: DailyRecord,
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void,
  onView: (apr: AprFile) => void,
  onDelete?: (apr: AprFile) => void,
  readOnly: boolean
}) => {
  const hasFiles = (record.aprs && record.aprs.length > 0) || !!record.aprArquivoNome;

  // Legacy support for single file
  const legacyApr: AprFile | null = record.aprArquivoNome ? {
    id: 'legacy',
    name: record.aprArquivoNome,
    enviadoEm: record.aprEnviadoEm || '',
    cloudUrl: record.aprCloudUrl,
    cloudBucket: record.aprCloudBucket,
    cloudPath: record.aprCloudPath
  } : null;

  const allAprs = [...(legacyApr ? [legacyApr] : []), ...(record.aprs || [])];

  return (
    <div className={`p-4 rounded-lg border-2 border-dashed ${hasFiles ? 'border-green-500 bg-green-50' : 'border-red-300 bg-red-50'} transition-colors mt-6`}>
      <div className="flex items-center justify-between mb-4">
        <h4 className={`text-sm font-bold ${hasFiles ? 'text-green-700' : 'text-red-600'}`}>
          APR / Análise de Risco (Obrigatório)
        </h4>
        {hasFiles && <Check className="w-5 h-5 text-green-600" />}
      </div>

      <div className="space-y-3 mb-4">
        {allAprs.map((apr, idx) => (
          <div key={apr.id || idx} className="flex items-center space-x-2 text-sm text-green-800 bg-white p-2 rounded border border-green-200">
            <FileCheck className="w-4 h-4" />
            <span className="truncate flex-1">{apr.name}</span>
            <span className="text-xs text-gray-500 whitespace-nowrap">
              {apr.enviadoEm ? new Date(apr.enviadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
            </span>
            <div className="flex items-center space-x-1 ml-2">
              <button
                type="button"
                onClick={() => onView(apr)}
                className="px-2 py-1 rounded border border-green-300 text-green-700 text-[10px] font-bold hover:bg-green-50"
              >
                VER
              </button>
              {!readOnly && onDelete && apr.id !== 'legacy' && (
                <button
                  type="button"
                  onClick={() => onDelete(apr)}
                  className="px-2 py-1 rounded border border-red-300 text-red-600 text-[10px] font-bold hover:bg-red-50"
                >
                  EXCLUIR
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {!readOnly && (
        <label className="flex items-center justify-center w-full py-3 px-4 bg-white border border-blue-300 rounded-lg shadow-sm cursor-pointer hover:bg-blue-50 text-blue-600 font-medium text-sm transition-colors">
          <Camera className="w-5 h-5 mr-2" />
          <span>{hasFiles ? 'Anexar Próxima Foto APR' : 'Tirar Foto / Anexar APR'}</span>
          <input type="file" className="hidden" accept="image/*,.pdf" onChange={onUpload} multiple />
        </label>
      )}
    </div>
  );
};

const ActivityActionSection = ({
  record,
  onAction,
  onEndClick,
  isFinalizing,
  onReturnAction,
  onTravelAction,
  onSendPendingStartWhatsApp,
  readOnly
}: {
  record: DailyRecord,
  onAction: (type: 'START_WORK' | 'END_WORK') => void,
  onEndClick: () => void,
  isFinalizing: boolean,
  onReturnAction: (type: 'START_RETURN' | 'END_RETURN') => void,
  onTravelAction: (type: 'START_TRAVEL' | 'END_TRAVEL') => void,
  onSendPendingStartWhatsApp: () => void,
  readOnly: boolean
}) => {
  const isTravelStarted = !!record.deslocamentoInicio;
  const isTravelEnded = !!record.deslocamentoFim;
  const isWorkStarted = !!record.atividadeInicio;
  const isWorkEnded = !!record.atividadeFim;

  const isReturnStarted = !!record.deslocamentoRetornoInicio;
  const isReturnEnded = !!record.deslocamentoRetornoFim;

  // Validation for "Iniciar Atividade"
  const isFormValid =
    !!record.localAtividade &&
    !!record.deslocamentoInicio &&
    !!record.empresa &&
    !!record.equipe &&
    !!record.encarregado1 &&
    !!record.disponibilidade &&
    !!record.tipoAtividade &&
    !!record.descricao;

  if (record.status === RecordStatus.ENCERRADO) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-xl z-40 pb-safe">
      <div className="max-w-4xl mx-auto space-y-3">

        {/* Return Travel and Arrival Buttons (Show only if Work Started) */}
        {isWorkStarted && (
          <div className="grid grid-cols-1 gap-2">
            <button
              disabled={readOnly}
              onClick={() => onReturnAction('START_RETURN')}
              className={`w-full flex items-center justify-center py-3 rounded-lg text-sm font-bold uppercase transition-all shadow-md ${isReturnStarted ? 'bg-gray-100 text-gray-500' : 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95'}`}
            >
              <Truck className="w-5 h-5 mr-2 transform scale-x-[-1]" />
              {isReturnStarted ? 'REINICIAR RETORNO' : 'INICIAR DESLOCAMENTO RETORNO'}
            </button>

            <button
              disabled={readOnly}
              onClick={() => onReturnAction('END_RETURN')}
              className={`w-full flex items-center justify-center py-3 rounded-lg text-sm font-bold uppercase transition-all shadow-md ${isReturnEnded ? 'bg-gray-100 text-gray-500' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'}`}
            >
              <MapPin className="w-5 h-5 mr-2" />
              {isReturnEnded ? 'REINICIAR CHEGADA BASE' : 'FINALIZAR DESLOCAMENTO RETORNO'}
            </button>
          </div>
        )}

        {/* Main Start/End Activity Buttons */}
        {!isWorkStarted ? (
          <div className="space-y-2">
            {!isFormValid && (
              <p className="text-[10px] text-red-500 text-center font-bold animate-pulse">
                Preencha todos os campos obrigatórios para liberar o início
              </p>
            )}
            <button
              disabled={readOnly || !isFormValid}
              onClick={() => onAction('START_WORK')}
              className={`w-full flex items-center justify-center py-4 rounded-xl text-sm font-bold uppercase shadow-lg transition-all ${!isFormValid
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 active:scale-95'
                }`}
            >
              <Zap className="w-5 h-5 mr-2" />
              INICIAR ATIVIDADE (Enviar WhatsApp)
            </button>
          </div>
        ) : (
          <>
            {record.startWhatsAppPending && !readOnly && (
              <button
                onClick={onSendPendingStartWhatsApp}
                className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-bold uppercase shadow-md bg-green-600 text-white hover:bg-green-700 active:scale-95 transition-all"
              >
                <PhoneCall className="w-5 h-5 mr-2" />
                ENVIAR WHATSAPP (PENDENTE)
              </button>
            )}

            <button
              disabled={readOnly || (isFinalizing && !record.aprArquivoNome && (!record.aprs || record.aprs.length === 0))}
              onClick={onEndClick}
              className={`w-full flex items-center justify-center py-4 rounded-xl text-sm font-bold uppercase shadow-lg transition-all ${isFinalizing && !record.aprArquivoNome && (!record.aprs || record.aprs.length === 0)
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
                }`}
            >
              <StopCircle className="w-5 h-5 mr-2" />
              {isFinalizing ? 'CONFIRMAR ENCERRAMENTO' : 'ENCERRAR ATIVIDADE DO DIA'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<DailyRecord | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Finalização (mostrar campos só ao encerrar)
  const [isFinalizing, setIsFinalizing] = useState(false);
  const finalizationRef = useRef<HTMLDivElement | null>(null);

  // Login State
  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const CREDS_MAP_KEY = 'eqtl_user_creds_map';
  const LAST_MATRICULA_KEY = 'eqtl_last_matricula';

  // Initial Load & Auth Check
  useEffect(() => {
    // 1. Check for persisted session (Auto-Login if session is active)
    const savedSession = localStorage.getItem('eqtl_session');
    if (savedSession) {
      try {
        const sessionUser = JSON.parse(savedSession);

        // Backward compat: older sessions may not include matricula
        const inferredMatricula =
          typeof sessionUser?.matricula === 'string' && sessionUser.matricula.trim()
            ? sessionUser.matricula.trim()
            : (typeof sessionUser?.name === 'string' && sessionUser.name.startsWith('Colaborador ')
              ? sessionUser.name.replace('Colaborador ', '').trim()
              : '');

        if (inferredMatricula && sessionUser?.matricula !== inferredMatricula) {
          sessionUser.matricula = inferredMatricula;
          localStorage.setItem('eqtl_session', JSON.stringify(sessionUser));
        }

        // Recover fullName and company from credsMap if missing
        if (sessionUser.matricula && (!sessionUser.fullName || !sessionUser.company)) {
          const mapRaw = localStorage.getItem(CREDS_MAP_KEY);
          const credsMap = mapRaw ? JSON.parse(mapRaw) : {};
          const creds = credsMap[sessionUser.matricula];
          if (creds) {
            if (creds.fullName) sessionUser.fullName = creds.fullName;
            if (creds.company) sessionUser.company = creds.company;
            if (creds.fullName) sessionUser.name = creds.fullName;
            localStorage.setItem('eqtl_session', JSON.stringify(sessionUser));
          }
        }

        setUser(sessionUser);
        setView('DASHBOARD');

        // Load per-user history
        setRecords(StorageService.getRecords());

        // Trigger Sync in background - FORÇA RESYNC AUTOMÁTICO
        if (isSupabaseConfigured()) {
          setIsSyncing(true);
          console.log('🔄 Sincronizando automaticamente...');
          StorageService.forceResyncAllRecords().then((result) => {
            console.log('✅ Sincronização automática completa:', result);
            setRecords(StorageService.getRecords()); // Update UI with synced status
            setIsSyncing(false);
          });
        }
      } catch (e) {
        localStorage.removeItem('eqtl_session');
      }
    } else {
      // No session: keep history hidden until login
      setRecords([]);
    }

    // 2. Prefill Matricula (last used)
    const lastMat = localStorage.getItem(LAST_MATRICULA_KEY);
    if (lastMat) setMatricula(lastMat);

    // Legacy migration: single-credential storage -> map storage
    const legacyCreds = localStorage.getItem('eqtl_user_creds');
    if (legacyCreds) {
      try {
        const parsed = JSON.parse(legacyCreds);
        const legacyMat = typeof parsed?.matricula === 'string' ? parsed.matricula.trim() : '';
        const legacyPwd = typeof parsed?.password === 'string' ? parsed.password : '';
        if (legacyMat && legacyPwd) {
          const mapRaw = localStorage.getItem(CREDS_MAP_KEY);
          const map = mapRaw ? JSON.parse(mapRaw) : {};
          map[legacyMat] = { password: legacyPwd };
          localStorage.setItem(CREDS_MAP_KEY, JSON.stringify(map));
          localStorage.setItem(LAST_MATRICULA_KEY, legacyMat);
        }
        localStorage.removeItem('eqtl_user_creds');
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const executeLogin = (mat: string, fName?: string, comp?: string) => {
    let role: 'ENCARREGADO' | 'ADMIN' = 'ENCARREGADO';
    if (mat.toLowerCase() === 'admin') {
      role = 'ADMIN';
    }

    const newUser: User = {
      name: fName || `Colaborador ${mat}`,
      fullName: fName,
      company: comp,
      matricula: mat,
      role: role
    };

    localStorage.setItem('eqtl_session', JSON.stringify(newUser));
    localStorage.setItem(LAST_MATRICULA_KEY, mat);
    setUser(newUser);
    setView('DASHBOARD');

    // Load per-user history immediately
    setRecords(StorageService.getRecords());

    // Trigger Sync on Login
    if (isSupabaseConfigured()) {
      setIsSyncing(true);

      // Sync user profile (name/company)
      StorageService.syncUserProfile(newUser);

      if (newUser.role === 'ADMIN') {
        StorageService.getAllCloudRecords().then(allRecords => {
          setRecords(allRecords);
          setIsSyncing(false);
        });
      } else {
        StorageService.syncPendingRecords().then(() => {
          setRecords(StorageService.getRecords());
          setIsSyncing(false);
        });
      }
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!matricula || !senha) {
      setLoginError('Por favor, preencha a matrícula e a senha.');
      return;
    }

    const mat = matricula.trim();

    // Lógica especial para ADMIN
    if (mat === 'ADMIN' && senha === '314189') {
      executeLogin('ADMIN', 'ADMINISTRADOR SISTEMA', 'EQUATORIAL');
      return;
    }

    // Storage Logic for Auth (per matricula)
    try {
      const mapRaw = localStorage.getItem(CREDS_MAP_KEY);
      const credsMap = mapRaw ? JSON.parse(mapRaw) : {};
      const existing = credsMap?.[mat];

      if (!existing || !existing.fullName) {
        // First time or missing profile info: go to registration
        setView('REGISTER');
        return;
      }

      if (existing.password !== senha) {
        setLoginError('Senha incorreta.');
        return;
      }

      localStorage.setItem(LAST_MATRICULA_KEY, mat);
      executeLogin(mat, existing.fullName, existing.company);
    } catch (e) {
      // Fallback: go to registration
      setView('REGISTER');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!fullName || !company) {
      setLoginError('Por favor, preencha seu nome completo e a empresa.');
      return;
    }

    const mat = matricula.trim();
    const cleanFullName = fullName.trim().toUpperCase();
    const cleanCompany = company.trim().toUpperCase();

    try {
      const mapRaw = localStorage.getItem(CREDS_MAP_KEY);
      const credsMap = mapRaw ? JSON.parse(mapRaw) : {};

      credsMap[mat] = {
        password: senha,
        fullName: cleanFullName,
        company: cleanCompany
      };

      localStorage.setItem(CREDS_MAP_KEY, JSON.stringify(credsMap));
      localStorage.setItem(LAST_MATRICULA_KEY, mat);

      executeLogin(mat, cleanFullName, cleanCompany);
    } catch (e) {
      setLoginError('Erro ao salvar dados de registro.');
    }
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!matricula || !senha) {
      setLoginError('Preencha a matrícula e a NOVA senha.');
      return;
    }

    const mat = matricula.trim();

    // Overwrite credentials for this matricula
    try {
      const mapRaw = localStorage.getItem(CREDS_MAP_KEY);
      const credsMap = mapRaw ? JSON.parse(mapRaw) : {};
      credsMap[mat] = { password: senha };
      localStorage.setItem(CREDS_MAP_KEY, JSON.stringify(credsMap));
      localStorage.setItem(LAST_MATRICULA_KEY, mat);
    } catch {
      const freshMap: any = {};
      freshMap[mat] = { password: senha };
      localStorage.setItem(CREDS_MAP_KEY, JSON.stringify(freshMap));
      localStorage.setItem(LAST_MATRICULA_KEY, mat);
    }

    alert('Senha redefinida com sucesso! Você já pode entrar com a nova senha.');
    setIsResettingPassword(false);
    // Optionally auto-login or let them type it again. Let's let them type to confirm.
    setSenha('');
  };

  const handleLogout = () => {
    localStorage.removeItem('eqtl_session');
    setUser(null);
    setSenha('');
    setFullName('');
    setCompany('');

    // Prefill last used matricula
    const lastMat = localStorage.getItem(LAST_MATRICULA_KEY);
    setMatricula(lastMat || '');
    setView('LOGIN');
  };

  const handleCreateNew = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const localDateStr = `${yyyy}-${mm}-${dd}`;

    const newRecord: DailyRecord = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      createdBy: user?.name || 'Unknown',
      dateStr: localDateStr,
      status: RecordStatus.RASCUNHO,
      localAtividade: '',
      equipe: '',
      empresa: user?.company || '',
      encarregado1: '',
      disponibilidade: '',
      tipoAtividade: '',
      numeroOS: '',
      descricao: '',
      retornoProgramacao: '',
      justificativaRetorno: '',
      synced: false,
      logs: []
    };
    newRecord.logs.push({
      timestamp: new Date().toISOString(),
      user: user?.name || 'Unknown',
      action: 'Criação',
      details: 'Registro criado'
    });

    setCurrentRecord(newRecord);
    setIsFinalizing(false);
    // This now attempts cloud save too
    StorageService.saveRecord(newRecord).then(() => {
      // We don't necessarily need to wait for cloud to switch view, 
      // but if we want to update the "sync" status on the list immediately:
      setRecords(StorageService.getRecords());
    });

    setView('FORM');
  };

  const handleOpenRecord = (record: DailyRecord) => {
    setCurrentRecord(record);
    setIsFinalizing(false);
    setView('FORM');
  };

  const updateField = (field: keyof DailyRecord, value: any) => {
    if (!currentRecord) return;

    // Validação de horários - impedir horários finais menores que iniciais
    const validateTimeOrder = (startField: keyof DailyRecord, endField: keyof DailyRecord, startLabel: string, endLabel: string) => {
      const startValue = field === startField ? value : currentRecord[startField];
      const endValue = field === endField ? value : currentRecord[endField];

      if (startValue && endValue) {
        // Converter para timestamp para comparar
        const getTimestamp = (timeStr: string | undefined) => {
          if (!timeStr) return 0;
          // Se for ISO
          if (timeStr.includes('T') || timeStr.includes('Z')) {
            return new Date(timeStr).getTime();
          }
          // Se for HH:MM
          if (timeStr.match(/^\d{2}:\d{2}$/)) {
            const [h, m] = timeStr.split(':');
            const today = new Date();
            today.setHours(parseInt(h), parseInt(m), 0, 0);
            return today.getTime();
          }
          return 0;
        };

        const startTime = getTimestamp(startValue as string);
        const endTime = getTimestamp(endValue as string);

        if (endTime < startTime) {
          alert(`❌ Erro: ${endLabel} não pode ser menor que ${startLabel}!\n\nVerifique os horários e tente novamente.`);
          return false;
        }
      }
      return true;
    };

    // Validar todos os pares de horários
    const validations = [
      { start: 'deslocamentoInicio' as keyof DailyRecord, end: 'deslocamentoFim' as keyof DailyRecord, startLabel: 'Início do Deslocamento', endLabel: 'Fim do Deslocamento' },
      { start: 'coiSolicitacao' as keyof DailyRecord, end: 'coiAutorizacao' as keyof DailyRecord, startLabel: 'Solicitação COI', endLabel: 'Autorização COI' },
      { start: 'atividadeInicio' as keyof DailyRecord, end: 'atividadeFim' as keyof DailyRecord, startLabel: 'Início da Atividade', endLabel: 'Fim da Atividade' },
      { start: 'atividadeInicioManual' as keyof DailyRecord, end: 'atividadeFimManual' as keyof DailyRecord, startLabel: 'Início da Atividade (Manual)', endLabel: 'Fim da Atividade (Manual)' },
      { start: 'aberturaOS' as keyof DailyRecord, end: 'liberacaoOS' as keyof DailyRecord, startLabel: 'Abertura de OS', endLabel: 'Liberação de OS' },
      { start: 'deslocamentoRetornoInicio' as keyof DailyRecord, end: 'deslocamentoRetornoFim' as keyof DailyRecord, startLabel: 'Início do Retorno', endLabel: 'Fim do Retorno' },
    ];

    for (const validation of validations) {
      if (field === validation.start || field === validation.end) {
        if (!validateTimeOrder(validation.start, validation.end, validation.startLabel, validation.endLabel)) {
          return; // Cancela a atualização se houver erro
        }
      }
    }

    const updated = { ...currentRecord, [field]: value };
    setCurrentRecord(updated);
    StorageService.saveRecord(updated);
  };

  const updateFields = (patch: Partial<DailyRecord>) => {
    if (!currentRecord) return;
    const updated = { ...currentRecord, ...patch };
    setCurrentRecord(updated);
    StorageService.saveRecord(updated);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && currentRecord) {
      const files = Array.from(e.target.files);
      let updatedRecord = { ...currentRecord };

      for (const file of files) {
        const fileId = (typeof crypto !== 'undefined' && crypto.randomUUID)
          ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).substring(2);

        const timestamp = new Date().toISOString();

        const newApr: AprFile = {
          id: fileId,
          name: file.name,
          enviadoEm: timestamp
        };

        updatedRecord = {
          ...updatedRecord,
          aprs: [...(updatedRecord.aprs || []), newApr],
          logs: [
            ...updatedRecord.logs,
            {
              timestamp,
              user: user?.name || '',
              action: 'Anexo APR (Múltiplo)',
              details: file.name
            }
          ]
        };

        // Salva o arquivo localmente
        try {
          await AprStorageService.saveAprFile({
            id: fileId,
            recordId: currentRecord.id,
            name: file.name,
            type: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
            size: file.size,
            lastModified: file.lastModified,
            blob: file
          });
        } catch (err) {
          console.error('Erro ao salvar localmente:', err);
        }

        // Se estiver online, envia para a nuvem
        if (navigator.onLine && isSupabaseConfigured() && user?.matricula) {
          try {
            const res = await AprCloudService.uploadAprToCloud({
              recordId: updatedRecord.id,
              matricula: user.matricula,
              dateStr: updatedRecord.dateStr,
              file
            });

            // Atualiza o registro com a URL da nuvem
            updatedRecord = {
              ...updatedRecord,
              aprs: updatedRecord.aprs!.map(a => a.id === fileId ? {
                ...a,
                cloudUrl: res.publicUrl,
                cloudBucket: res.bucket,
                cloudPath: res.path
              } : a)
            };
          } catch (err) {
            console.error('Erro ao enviar para nuvem:', err);
          }
        }
      }

      setCurrentRecord(updatedRecord);
      StorageService.saveRecord(updatedRecord);
    }
  };

  const handleFileDelete = async (apr: AprFile) => {
    if (!currentRecord || !apr.id) return;
    if (!confirm(`Deseja excluir o anexo "${apr.name}"?`)) return;

    const updated = {
      ...currentRecord,
      aprs: (currentRecord.aprs || []).filter(a => a.id !== apr.id),
      logs: [
        ...currentRecord.logs,
        {
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'Exclusão APR',
          details: apr.name
        }
      ]
    };

    await AprStorageService.deleteAprFile(apr.id);
    setCurrentRecord(updated);
    StorageService.saveRecord(updated);
  };

  const handleViewApr = async (apr?: AprFile) => {
    if (!currentRecord) return;

    // Se não passou uma APR específica, tenta pegar a legada se existir
    if (!apr && currentRecord.aprArquivoNome) {
      apr = {
        id: 'legacy',
        name: currentRecord.aprArquivoNome,
        enviadoEm: currentRecord.aprEnviadoEm || '',
        cloudUrl: currentRecord.aprCloudUrl
      };
    }

    if (!apr) return;

    try {
      let entry: any;
      if (apr.id !== 'legacy') {
        entry = await AprStorageService.getAprFile(apr.id);
      } else {
        // Fallback para o modo antigo indexado por recordId
        entry = await AprStorageService.getAprFile(currentRecord.id);
      }

      if (!entry) {
        if (apr.cloudUrl) {
          window.open(apr.cloudUrl, '_blank');
          return;
        }
        alert('Arquivo da APR não está disponível neste aparelho nem na nuvem.');
        return;
      }

      const url = URL.createObjectURL(entry.blob);
      window.open(url, '_blank');
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      alert('Não foi possível abrir a APR agora.');
    }
  };


  const syncAprs = async (record: DailyRecord): Promise<DailyRecord> => {
    if (!navigator.onLine || !isSupabaseConfigured() || !user?.matricula) return record;

    let updated = { ...record };
    let changed = false;

    // 1. Legado
    if (updated.aprArquivoNome && !updated.aprCloudUrl) {
      try {
        const localApr = await AprStorageService.getAprFile(updated.id);
        if (localApr?.blob) {
          const file = new File([localApr.blob], localApr.name, { type: localApr.type });
          const res = await AprCloudService.uploadAprToCloud({
            recordId: updated.id,
            matricula: user.matricula,
            dateStr: updated.dateStr,
            file
          });
          updated.aprCloudUrl = res.publicUrl;
          updated.aprCloudBucket = res.bucket;
          updated.aprCloudPath = res.path;
          changed = true;
        }
      } catch (e) { console.error('Failed to sync legacy APR', e); }
    }

    // 2. Múltiplos
    if (updated.aprs && updated.aprs.length > 0) {
      const newAprs = [...updated.aprs];
      let aprsChanged = false;

      for (let i = 0; i < newAprs.length; i++) {
        const apr = newAprs[i];
        if (!apr.cloudUrl) {
          try {
            const localApr = await AprStorageService.getAprFile(apr.id);
            if (localApr?.blob) {
              const file = new File([localApr.blob], localApr.name, { type: localApr.type });
              const res = await AprCloudService.uploadAprToCloud({
                recordId: updated.id,
                matricula: user.matricula,
                dateStr: updated.dateStr,
                file
              });
              newAprs[i] = {
                ...apr,
                cloudUrl: res.publicUrl,
                cloudBucket: res.bucket,
                cloudPath: res.path
              };
              aprsChanged = true;
              changed = true;
            }
          } catch (e) { console.error('Failed to sync multi APR', e); }
        }
      }

      if (aprsChanged) {
        updated.aprs = newAprs;
      }
    }

    if (changed) {
      StorageService.saveRecord(updated);
    }
    return updated;
  };

  const handleTravelAction = async (type: 'START_TRAVEL' | 'END_TRAVEL') => {
    if (!currentRecord) return;
    const timestamp = new Date().toISOString();
    let updated = { ...currentRecord };

    const getPos = (): Promise<GeolocationPosition | null> => {
      return new Promise((resolve) => {
        if (!('geolocation' in navigator)) return resolve(null);
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      });
    };

    if (type === 'START_TRAVEL') {
      updated.deslocamentoInicio = timestamp;
      updated.status = RecordStatus.INICIADO;
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Início Deslocamento' });

      // Capturar localização na saída antes de enviar WhatsApp
      const pos = await getPos();
      if (pos) {
        updated.deslocamentoInicioLat = pos.coords.latitude;
        updated.deslocamentoInicioLng = pos.coords.longitude;
        updated.deslocamentoInicioAccuracy = pos.coords.accuracy;
        updated.logs.push({
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'GPS Saída',
          details: `Lat ${pos.coords.latitude.toFixed(6)} / Lng ${pos.coords.longitude.toFixed(6)} (±${Math.round(pos.coords.accuracy)}m)`
        });
      }

      // Verificar conexão antes de enviar WhatsApp
      if (!navigator.onLine) {
        updated.travelStartWhatsAppPending = true;
        StorageService.saveRecord(updated);
        setCurrentRecord(updated);
        alert('⚠️ Sem internet: deslocamento registrado. O WhatsApp de início ficou pendente e poderá ser enviado quando voltar a conexão.');
        setRecords(StorageService.getRecords());
        return;
      }

      // Enviar WhatsApp de Início de Deslocamento e sincronizar com Supabase
      StorageService.saveRecord(updated, true);
      WhatsAppService.sendStartTravelMessage(updated);
    } else if (type === 'END_TRAVEL') {
      updated.deslocamentoFim = timestamp;
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Fim Deslocamento' });

      // Capturar localização na chegada antes de enviar WhatsApp
      const pos = await getPos();
      if (pos) {
        updated.deslocamentoFimLat = pos.coords.latitude;
        updated.deslocamentoFimLng = pos.coords.longitude;
        updated.deslocamentoFimAccuracy = pos.coords.accuracy;
        updated.logs.push({
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'GPS Chegada',
          details: `Lat ${pos.coords.latitude.toFixed(6)} / Lng ${pos.coords.longitude.toFixed(6)} (±${Math.round(pos.coords.accuracy)}m)`
        });
      }

      // Verificar conexão antes de enviar WhatsApp
      if (!navigator.onLine) {
        updated.travelEndWhatsAppPending = true;
        StorageService.saveRecord(updated);
        setCurrentRecord(updated);
        alert('⚠️ Sem internet: chegada registrada. O WhatsApp de chegada ficou pendente e poderá ser enviado quando voltar a conexão.');
        setRecords(StorageService.getRecords());
        return;
      }

      // Enviar WhatsApp de Fim de Deslocamento (Chegada) e sincronizar com Supabase
      StorageService.saveRecord(updated, true);
      WhatsAppService.sendEndTravelMessage(updated);
    }

    setCurrentRecord(updated);
  };

  const handleReturnAction = (type: 'START_RETURN' | 'END_RETURN') => {
    if (!currentRecord) return;
    const timestamp = new Date().toISOString();
    let updated = { ...currentRecord };

    if (type === 'START_RETURN') {
      updated.deslocamentoRetornoInicio = timestamp;
      // If activity execution hasn't been explicitly stopped yet, stop it now, 
      // because you can't return while working.
      if (!updated.atividadeFim) {
        updated.atividadeFim = timestamp;
      }
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Início Retorno' });
    } else if (type === 'END_RETURN') {
      updated.deslocamentoRetornoFim = timestamp;
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Fim Retorno' });
    }

    setCurrentRecord(updated);
    StorageService.saveRecord(updated);
  };

  const handleActivityAction = async (type: 'START_WORK' | 'END_WORK') => {
    if (!currentRecord) return;
    const timestamp = new Date().toISOString();
    let updated = { ...currentRecord };

    const getPos = (): Promise<GeolocationPosition | null> => {
      return new Promise((resolve) => {
        if (!('geolocation' in navigator)) return resolve(null);
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      });
    };

    if (type === 'START_WORK') {
      updated.atividadeInicio = timestamp;
      updated.status = RecordStatus.EM_ANDAMENTO;
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Início Atividade' });

      // Capturar localização no início da atividade
      const pos = await getPos();
      if (pos) {
        updated.atividadeInicioLat = pos.coords.latitude;
        updated.atividadeInicioLng = pos.coords.longitude;
        updated.atividadeInicioAccuracy = pos.coords.accuracy;
        updated.logs.push({
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'GPS Início Atividade',
          details: `Lat ${pos.coords.latitude.toFixed(6)} / Lng ${pos.coords.longitude.toFixed(6)} (±${Math.round(pos.coords.accuracy)}m)`
        });
      }

      // Se estiver offline, não dá para abrir WhatsApp nem fazer upload da APR.
      // Marca como pendente para enviar depois quando voltar a internet.
      if (!navigator.onLine) {
        updated.startWhatsAppPending = true;
        StorageService.saveRecord(updated);
        setCurrentRecord(updated);
        alert('Sem internet: atividade iniciada. O WhatsApp ficou pendente e poderá ser enviado quando voltar a conexão.');

        setRecords(StorageService.getRecords());
        setView('DASHBOARD');
        return;
      }

      StorageService.saveRecord(updated);
      setCurrentRecord(updated);

      // Antes de abrir o WhatsApp, tente garantir que existam links das APRs na nuvem.
      syncAprs(updated).then(syncedUpdated => {
        setCurrentRecord(syncedUpdated);
        StorageService.saveRecord(syncedUpdated, true);
        WhatsAppService.sendStartActivityMessage(syncedUpdated);
      });

      // Refresh list and go to Dashboard
      setRecords(StorageService.getRecords());
      setView('DASHBOARD');
    }
    else if (type === 'END_WORK') {
      // If not already set by return logic, set it now
      if (!updated.atividadeFim) {
        updated.atividadeFim = timestamp;
      }
      updated.status = RecordStatus.ENCERRADO;
      updated.logs.push({ timestamp, user: user?.name || '', action: 'Encerramento' });

      // Se estiver offline, não dá para abrir WhatsApp. Marca como pendente.
      if (!navigator.onLine) {
        updated.endWhatsAppPending = true;
        StorageService.saveRecord(updated);
        setCurrentRecord(updated);
        alert('Sem internet: atividade encerrada. O WhatsApp de encerramento ficou pendente e poderá ser enviado quando voltar a conexão.');

        setRecords(StorageService.getRecords());
        setView('DASHBOARD');
        return;
      }

      StorageService.saveRecord(updated);
      setCurrentRecord(updated);

      // Tenta garantir links das APRs antes de mandar WhatsApp
      syncAprs(updated).then(syncedUpdated => {
        const finalUpdate = { ...syncedUpdated, endWhatsAppPending: false };
        StorageService.saveRecord(finalUpdate, true);
        setCurrentRecord(finalUpdate);
        WhatsAppService.sendEndActivityMessage(finalUpdate);
      });

      // Refresh list and go to Dashboard
      setRecords(StorageService.getRecords());
      setView('DASHBOARD');
    }
  };

  const handleSendPendingStartWhatsApp = async () => {
    if (!currentRecord) return;

    if (!navigator.onLine) {
      alert('Você ainda está sem internet.');
      return;
    }

    // Tenta garantir links das APRs antes de mandar.
    const updated = await syncAprs(currentRecord);

    const finalUpdate = {
      ...updated,
      startWhatsAppPending: false,
      logs: [
        ...updated.logs,
        {
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'WhatsApp Início (Pendente)'
        }
      ]
    };

    setCurrentRecord(finalUpdate);
    StorageService.saveRecord(finalUpdate, true);
    WhatsAppService.sendStartActivityMessage(finalUpdate);
  };

  const handleSendPendingEndWhatsApp = async (record: DailyRecord) => {
    if (!navigator.onLine) {
      alert('Você ainda está sem internet.');
      return;
    }

    // Tenta garantir links das APRs antes de mandar.
    const updated = await syncAprs(record);

    const finalUpdate = {
      ...updated,
      endWhatsAppPending: false,
      logs: [
        ...updated.logs,
        {
          timestamp: new Date().toISOString(),
          user: user?.name || '',
          action: 'WhatsApp Encerramento (Pendente)'
        }
      ]
    };

    // Persistir + refletir no estado - Sincronizar com Supabase ao enviar para WhatsApp
    StorageService.saveRecord(finalUpdate, true);
    setCurrentRecord((prev) => (prev?.id === finalUpdate.id ? finalUpdate : prev));
    setRecords(StorageService.getRecords());

    WhatsAppService.sendEndActivityMessage(finalUpdate);
  };

  const scrollToFinalization = () => {
    requestAnimationFrame(() => {
      finalizationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleEndClick = () => {
    if (!currentRecord) return;

    // 1º clique: mostrar os campos (não confundir no início)
    if (!isFinalizing) {
      setIsFinalizing(true);
      scrollToFinalization();
      return;
    }

    // 2º clique: encerrar (campos opcionais)
    handleActivityAction('END_WORK');
    setIsFinalizing(false);
  };

  // --- Views ---

  if (view === 'REGISTER') {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center">
          <div>
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-full mb-6">
              <UserIcon className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Primeiro Acesso</h1>
            <p className="text-gray-500 text-sm mt-1">Complete seu perfil para continuar</p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="mt-8 space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Matrícula</label>
              <input
                type="text"
                value={matricula}
                disabled
                className="block w-full px-3 py-3 border border-gray-200 bg-gray-50 rounded-lg text-sm text-gray-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Nome Completo</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Seu nome completo"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Empresa</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Truck className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Nome da empresa"
                  required
                />
              </div>
            </div>

            {loginError && (
              <p className="text-red-500 text-xs text-center font-semibold bg-red-50 p-2 rounded border border-red-100">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-lg transition-colors shadow-lg active:scale-95 transform duration-150"
            >
              CONCLUIR E ENTRAR
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setView('LOGIN');
                  setLoginError('');
                }}
                className="text-sm text-gray-500 hover:text-gray-700 font-medium underline"
              >
                Voltar
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (view === 'LOGIN') {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center">
          <div>
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 rounded-full mb-6">
              {isResettingPassword ? (
                <RefreshCw className="w-10 h-10 text-orange-600" />
              ) : (
                <Zap className="w-10 h-10 text-blue-600 fill-blue-600" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isResettingPassword ? 'Redefinir Senha' : 'Equatorial Energia'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {isResettingPassword ? 'Informe a nova senha abaixo' : 'Acesso ao Sistema de Campo'}
            </p>
          </div>

          <form onSubmit={isResettingPassword ? handleResetPasswordSubmit : handleLoginSubmit} className="mt-8 space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Matrícula</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Digite sua matrícula"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">
                {isResettingPassword ? 'Nova Senha' : 'Senha'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder={isResettingPassword ? "Nova senha segura" : "••••••••"}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {loginError && (
              <p className="text-red-500 text-xs text-center font-semibold bg-red-50 p-2 rounded border border-red-100">{loginError}</p>
            )}

            <button
              type="submit"
              className={`w-full text-white font-bold py-3.5 rounded-lg transition-colors shadow-lg active:scale-95 transform duration-150
                ${isResettingPassword ? 'bg-orange-600 hover:bg-orange-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isResettingPassword ? 'SALVAR NOVA SENHA' : 'INICIAR'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsResettingPassword(!isResettingPassword);
                  setLoginError('');
                  setSenha('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium underline"
              >
                {isResettingPassword ? 'Cancelar / Voltar ao Login' : 'Esqueci a senha'}
              </button>
            </div>
          </form>

          {!isSupabaseConfigured() && (
            <p className="text-[10px] text-red-400 mt-4 font-bold bg-red-50 p-2 rounded">
              ⚠️ Banco de dados não configurado.
            </p>
          )}

          <p className="text-[10px] text-gray-400 mt-4">Ambiente Corporativo Seguro • v1.5.2</p>
        </div>
      </div>
    );
  }

  const isEditable = (user?.role === 'ADMIN') || (currentRecord?.status !== RecordStatus.ENCERRADO);

  return (
    <Layout user={user!} onLogout={handleLogout}>
      {view === 'DASHBOARD' && (
        <Dashboard
          records={records}
          onCreateNew={handleCreateNew}
          onOpenRecord={handleOpenRecord}
          onSendPendingEndWhatsApp={handleSendPendingEndWhatsApp}
          onDeleteRecord={async (id) => {
            try {
              console.log('🗑️ Deletando registro:', id);
              const deleted = await StorageService.deleteRecord(id);
              console.log('Resultado do delete:', deleted);

              // Sempre recarrega os dados após tentar deletar
              setTimeout(async () => {
                if (user?.role === 'ADMIN') {
                  const updated = await StorageService.getAllCloudRecords();
                  setRecords(updated);
                } else {
                  const updated = StorageService.getRecords();
                  setRecords(updated);
                }
              }, 300);
            } catch (err) {
              console.error('❌ Erro ao deletar:', err);
            }
          }}
          onExportAll={async () => {
            if (records.length === 0) return alert('Nenhum dado para exportar.');
            const { exportRecordsToExcel } = await import('./services/exportService');
            exportRecordsToExcel(records);
          }}
          onForceResync={async () => {
            const result = await StorageService.forceResyncAllRecords();
            console.log('📊 Resultado da re-sincronização:', result);

            // Recarregar registros após sincronização
            if (user?.role === 'ADMIN') {
              const updated = await StorageService.getAllCloudRecords();
              setRecords(updated);
            } else {
              const updated = StorageService.getRecords();
              setRecords(updated);
            }
          }}
          user={user}
        />
      )}

      {view === 'FORM' && currentRecord && (
        <div className="pb-44 animate-fade-in">
          {/* Header Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={async () => {
                if (user?.role === 'ADMIN') {
                  const updated = await StorageService.getAllCloudRecords();
                  setRecords(updated);
                } else {
                  setRecords(StorageService.getRecords()); // Refresh records on back
                }
                setView('DASHBOARD');
              }}
              className="text-gray-500 hover:text-gray-700 flex items-center"
            >
              <ArrowLeft className="w-5 h-5 mr-1" /> Voltar
            </button>
            <div className="flex items-center space-x-2">
              {currentRecord.synced ? (
                <div className="flex items-center text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded">
                  <Cloud className="w-3 h-3 mr-1" /> Salvo na Nuvem
                </div>
              ) : (
                <div className="flex items-center text-orange-600 text-xs font-bold bg-orange-50 px-2 py-1 rounded">
                  <CloudOff className="w-3 h-3 mr-1" /> Pendente Envio
                </div>
              )}

              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                ${currentRecord.status === RecordStatus.ENCERRADO ? 'bg-green-100 text-green-700' :
                  currentRecord.status === RecordStatus.EM_ANDAMENTO ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'}`}>
                {currentRecord.status}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">

              {/* Static Header Info */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 grid grid-cols-2 gap-4 mb-6">
                <div>
                  <FormUI.Label>Data do Registro</FormUI.Label>
                  <p className="text-sm font-medium text-gray-900">
                    {currentRecord.dateStr.split('-').reverse().join('/')}
                  </p>
                </div>
                <div>
                  <FormUI.Label>Responsável</FormUI.Label>
                  <p className="text-sm font-medium text-gray-900 truncate">{currentRecord.createdBy}</p>
                </div>
              </div>

              {/* Destino (Moved to top for visibility) */}
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-100 rounded-xl">
                <FormUI.Label required>Local da Atividade (Destino)</FormUI.Label>
                <FormUI.Select
                  disabled={!isEditable}
                  options={Constants.LOCAIS_ATIVIDADE}
                  value={currentRecord.localAtividade}
                  onChange={e => updateField('localAtividade', e.target.value)}
                />

                {/* Dropdown de Equipamentos - aparece apenas se "EQUIPAMENTO AUTOMACAO RD" for selecionado */}
                {currentRecord.localAtividade === "EQUIPAMENTO AUTOMACAO RD" && (
                  <div className="mt-4">
                    <FormUI.Label required>Equipamento</FormUI.Label>
                    <input
                      list="equipamentos-list"
                      disabled={!isEditable}
                      className="block w-full px-3 py-2.5 text-sm bg-white border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg shadow-sm disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="Digite ou selecione o equipamento..."
                      value={currentRecord.equipamentoAutomacao || ''}
                      onChange={e => updateField('equipamentoAutomacao', e.target.value)}
                    />
                    <datalist id="equipamentos-list">
                      {Constants.EQUIPAMENTOS_AUTOMACAO_RD.map(equip => (
                        <option key={equip} value={equip} />
                      ))}
                    </datalist>
                  </div>
                )}
              </div>

              {/* 1. Travel Section (Priority) */}
              <TravelSection
                record={currentRecord}
                onAction={handleTravelAction}
                onUpdateField={updateField}
                readOnly={!isEditable}
              />

              <hr className="my-6 border-gray-200" />

              {/* 3. Basic Info */}
              <div>
                <FormUI.SectionTitle>3. Dados da Ordem de Serviço</FormUI.SectionTitle>
                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <FormUI.Label required>Empresa</FormUI.Label>
                      <FormUI.Select
                        disabled={!isEditable}
                        options={Constants.EMPRESAS}
                        value={currentRecord.empresa}
                        onChange={e => updateField('empresa', e.target.value)}
                      />
                    </div>
                    <div>
                      <FormUI.Label required>Equipe</FormUI.Label>
                      <FormUI.Select
                        disabled={!isEditable}
                        options={Constants.EQUIPES}
                        value={currentRecord.equipe}
                        onChange={e => updateField('equipe', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Team Composition with Sequential List */}
              <div className="mt-8">
                <FormUI.SectionTitle>4. Composição da Equipe</FormUI.SectionTitle>

                <div className="space-y-4">
                  <div>
                    <FormUI.Label required>Encarregado 1</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.ENCARREGADOS}
                      value={currentRecord.encarregado1}
                      onChange={e => updateField('encarregado1', e.target.value)}
                    />
                  </div>
                  <div>
                    <FormUI.Label>Encarregado 2</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.ENCARREGADOS}
                      value={currentRecord.encarregado2 || ''}
                      onChange={e => updateField('encarregado2', e.target.value)}
                    />
                  </div>
                  <div>
                    <FormUI.Label>Encarregado 3</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.ENCARREGADOS}
                      value={currentRecord.encarregado3 || ''}
                      onChange={e => updateField('encarregado3', e.target.value)}
                    />
                  </div>
                  <div>
                    <FormUI.Label>Encarregado 4</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.ENCARREGADOS}
                      value={currentRecord.encarregado4 || ''}
                      onChange={e => updateField('encarregado4', e.target.value)}
                    />
                  </div>

                  <div className="pt-2">
                    <FormUI.Label required>Disponibilidade da Equipe</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.DISPONIBILIDADES}
                      value={currentRecord.disponibilidade}
                      onChange={e => updateField('disponibilidade', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* 5. Task Details */}
              <div className="mt-8">
                <FormUI.SectionTitle>5. Detalhes da Execução</FormUI.SectionTitle>
                <div className="space-y-4">
                  <div>
                    <FormUI.Label required>Tipo de Atividade</FormUI.Label>
                    <FormUI.Select
                      disabled={!isEditable}
                      options={Constants.TIPOS_ATIVIDADE}
                      value={currentRecord.tipoAtividade}
                      onChange={e => updateField('tipoAtividade', e.target.value)}
                    />
                  </div>
                  <div>
                    <FormUI.Label>Número da OS</FormUI.Label>
                    <FormUI.Input
                      disabled={!isEditable}
                      value={currentRecord.numeroOS}
                      onChange={e => updateField('numeroOS', e.target.value)}
                      placeholder="Ex: 2023-998877"
                    />
                  </div>
                  <div>
                    <FormUI.Label>Nº da Ordem SAP</FormUI.Label>
                    <FormUI.Input
                      disabled={!isEditable}
                      value={currentRecord.ordemSAP || ''}
                      onChange={e => updateField('ordemSAP', e.target.value)}
                      placeholder="Ex: 4500012345"
                    />
                  </div>
                  <div>
                    <FormUI.Label required>Descrição Detalhada</FormUI.Label>
                    <FormUI.TextArea
                      disabled={!isEditable}
                      value={currentRecord.descricao}
                      onChange={e => updateField('descricao', e.target.value)}
                      placeholder="Descreva o que será realizado..."
                    />
                  </div>
                </div>
              </div>

              {/* 6. Relatório de Execução / Observações (Moved to finalization) */}
              {(isFinalizing || currentRecord.status === RecordStatus.ENCERRADO) && (
                <div ref={finalizationRef} className="mt-8 animate-fade-in space-y-6 pt-6 border-t border-gray-100">
                  <div>
                    <FormUI.SectionTitle>6. Relatório de Execução / Observações</FormUI.SectionTitle>
                    <p className="text-xs text-gray-500 mb-2">
                      Descreva abaixo as ocorrências, pendências ou detalhes do que foi executado durante o dia.
                    </p>
                    <FormUI.TextArea
                      disabled={user?.role !== 'ENCARREGADO' && user?.role !== 'ADMIN' && currentRecord.status === RecordStatus.ENCERRADO}
                      value={currentRecord.observacoesGerais || ''}
                      onChange={e => updateField('observacoesGerais', e.target.value)}
                      placeholder="Ex: Atividade finalizada com sucesso. Trocados 3 isoladores..."
                      style={{ height: '120px' }}
                    />
                  </div>

                  {/* APR Section */}
                  <div className="mt-2">
                    <APRSection
                      record={currentRecord}
                      onUpload={handleFileUpload}
                      onView={handleViewApr}
                      onDelete={handleFileDelete}
                      readOnly={!isFinalizing && currentRecord.status === RecordStatus.ENCERRADO}
                    />
                  </div>

                  <div>
                    <FormUI.Label>RETORNO DA PROGRAMAÇÃO</FormUI.Label>
                    <FormUI.Select
                      disabled={!isFinalizing || (user?.role !== 'ENCARREGADO' && user?.role !== 'ADMIN') || currentRecord.status === RecordStatus.ENCERRADO}
                      options={Constants.RETORNOS_PROGRAMACAO}
                      value={currentRecord.retornoProgramacao || ''}
                      onChange={e => {
                        const value = e.target.value;
                        updateFields({
                          retornoProgramacao: value,
                          ...(value === 'ATIVIDADE EXECUTADA' ? { justificativaRetorno: '' } : {})
                        });
                      }}
                    />
                  </div>

                  <div>
                    <FormUI.Label>JUSTIFICATIVA DO RETORNO DA PROGRAMAÇÃO</FormUI.Label>
                    <FormUI.Select
                      disabled={!isFinalizing || (user?.role !== 'ENCARREGADO' && user?.role !== 'ADMIN') || currentRecord.status === RecordStatus.ENCERRADO || (currentRecord.retornoProgramacao || '').trim() === 'ATIVIDADE EXECUTADA'}
                      options={Constants.JUSTIFICATIVAS_RETORNO}
                      value={currentRecord.justificativaRetorno || ''}
                      onChange={e => updateField('justificativaRetorno', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Activity Times and Info Section (Section 6.5) */}
              {(isFinalizing || currentRecord.status === RecordStatus.ENCERRADO) && (
                <div className="mt-8 animate-fade-in space-y-6 pt-6 border-t border-gray-100">
                  <div>
                    <FormUI.SectionTitle>Informações da Atividade</FormUI.SectionTitle>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FormUI.Label>Abertura de OS</FormUI.Label>
                      <FormUI.Input
                        type="time"
                        disabled={!isEditable}
                        value={currentRecord.aberturaOS || ''}
                        onChange={e => updateField('aberturaOS', e.target.value)}
                      />
                    </div>
                    <div>
                      <FormUI.Label>Liberação de OS</FormUI.Label>
                      <FormUI.Input
                        type="time"
                        disabled={!isEditable}
                        value={currentRecord.liberacaoOS || ''}
                        onChange={e => updateField('liberacaoOS', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FormUI.Label>Início da Atividade</FormUI.Label>
                      <FormUI.Input
                        type="time"
                        disabled={!isEditable}
                        value={currentRecord.atividadeInicioManual || ''}
                        onChange={e => updateField('atividadeInicioManual', e.target.value)}
                      />
                    </div>
                    <div>
                      <FormUI.Label>Fim da Atividade</FormUI.Label>
                      <FormUI.Input
                        type="time"
                        disabled={!isEditable}
                        value={currentRecord.atividadeFimManual || ''}
                        onChange={e => updateField('atividadeFimManual', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <FormUI.Label>Houve Paralisação da Atividade?</FormUI.Label>
                    <div className="flex gap-4 mt-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          disabled={!isEditable}
                          checked={currentRecord.houveParalisacao === true}
                          onChange={() => updateField('houveParalisacao', true)}
                          className="mr-2 w-4 h-4"
                        />
                        <span className="text-sm font-medium">SIM</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          disabled={!isEditable}
                          checked={currentRecord.houveParalisacao === false}
                          onChange={() => updateField('houveParalisacao', false)}
                          className="mr-2 w-4 h-4"
                        />
                        <span className="text-sm font-medium">NÃO</span>
                      </label>
                    </div>
                  </div>

                  {currentRecord.houveParalisacao === true && (
                    <div className="space-y-4 animate-fade-in">
                      <div>
                        <FormUI.Label>Motivo da Paralisação</FormUI.Label>
                        <FormUI.TextArea
                          disabled={!isEditable}
                          value={currentRecord.motivoParalisacao || ''}
                          onChange={e => updateField('motivoParalisacao', e.target.value)}
                          placeholder="Descreva o motivo da paralisação..."
                        />
                      </div>
                      <div>
                        <FormUI.Label>Tempo da Paralisação</FormUI.Label>
                        <FormUI.Input
                          disabled={!isEditable}
                          value={currentRecord.tempoParalisacao || ''}
                          onChange={e => updateField('tempoParalisacao', e.target.value)}
                          placeholder="Ex: 2 horas, 30 minutos"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Return Travel Display (Section 7) */}
              <ReturnSection record={currentRecord} readOnly={!isEditable} onUpdateField={updateField} />

            </div>
          </div>

          {/* Action Bar (Only Activity) */}
          <ActivityActionSection
            record={currentRecord}
            onAction={handleActivityAction}
            onEndClick={handleEndClick}
            isFinalizing={isFinalizing}
            onReturnAction={handleReturnAction}
            onTravelAction={handleTravelAction}
            onSendPendingStartWhatsApp={handleSendPendingStartWhatsApp}
            readOnly={user?.role !== 'ENCARREGADO' && user?.role !== 'ADMIN'}
          />

        </div>
      )}
    </Layout>
  );
};

export default App;
