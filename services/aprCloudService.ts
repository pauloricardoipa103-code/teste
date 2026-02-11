import { SUPABASE_APR_BUCKET } from '../constants';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const sanitizeFilename = (name: string) => {
  const base = name.trim() || 'apr';
  return base.replace(/[^a-zA-Z0-9._-]/g, '_');
};

export type AprCloudUploadResult = {
  bucket: string;
  path: string;
  publicUrl: string;
};

export const uploadAprToCloud = async (params: {
  recordId: string;
  matricula: string;
  dateStr: string;
  file: File;
}): Promise<AprCloudUploadResult> => {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado.');
  }

  const bucket = SUPABASE_APR_BUCKET || 'apr-files';
  const safeMatricula = (params.matricula || 'sem_matricula').replace(/[^0-9A-Za-z_-]/g, '_');
  const safeName = sanitizeFilename(params.file.name);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  const path = `${safeMatricula}/${params.dateStr}/${params.recordId}/${timestamp}_${safeName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, params.file, {
      upsert: true,
      contentType: params.file.type || undefined
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Não foi possível gerar URL pública da APR.');
  }

  return {
    bucket,
    path,
    publicUrl: data.publicUrl
  };
};
