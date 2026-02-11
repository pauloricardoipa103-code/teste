-- SQL para adicionar as colunas faltantes na tabela registros_diarios
-- Execute este script no Editor SQL do Supabase (https://supabase.com/dashboard/project/zmwiwnnzpwekmrzqiqzk/sql/new)

-- Verificar se as colunas existem e adicionar se necessário
DO $$ 
BEGIN
    -- Adicionar encarregado2 se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'encarregado2'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN encarregado2 TEXT;
        RAISE NOTICE 'Coluna encarregado2 adicionada';
    END IF;

    -- Adicionar encarregado3 se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'encarregado3'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN encarregado3 TEXT;
        RAISE NOTICE 'Coluna encarregado3 adicionada';
    END IF;

    -- Adicionar encarregado4 se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'encarregado4'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN encarregado4 TEXT;
        RAISE NOTICE 'Coluna encarregado4 adicionada';
    END IF;

    -- Adicionar disponibilidade se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'disponibilidade'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN disponibilidade TEXT;
        RAISE NOTICE 'Coluna disponibilidade adicionada';
    END IF;

    -- Adicionar ordem_sap se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'ordem_sap'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN ordem_sap TEXT;
        RAISE NOTICE 'Coluna ordem_sap adicionada';
    END IF;

    -- Adicionar descricao se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'descricao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN descricao TEXT;
        RAISE NOTICE 'Coluna descricao adicionada';
    END IF;

    -- Adicionar equipamento_automacao se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'equipamento_automacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN equipamento_automacao TEXT;
        RAISE NOTICE 'Coluna equipamento_automacao adicionada';
    END IF;

    -- Adicionar retorno_programacao se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'retorno_programacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN retorno_programacao TEXT;
        RAISE NOTICE 'Coluna retorno_programacao adicionada';
    END IF;

    -- Adicionar justificativa_retorno se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'justificativa_retorno'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN justificativa_retorno TEXT;
        RAISE NOTICE 'Coluna justificativa_retorno adicionada';
    END IF;

    -- Adicionar colunas de horários e observações se não existirem
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_inicio'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_inicio TIMESTAMPTZ;
        RAISE NOTICE 'Coluna deslocamento_inicio adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_fim'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_fim TIMESTAMPTZ;
        RAISE NOTICE 'Coluna deslocamento_fim adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'atividade_inicio'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN atividade_inicio TIMESTAMPTZ;
        RAISE NOTICE 'Coluna atividade_inicio adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'atividade_fim'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN atividade_fim TIMESTAMPTZ;
        RAISE NOTICE 'Coluna atividade_fim adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_retorno_inicio'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_retorno_inicio TIMESTAMPTZ;
        RAISE NOTICE 'Coluna deslocamento_retorno_inicio adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_retorno_fim'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_retorno_fim TIMESTAMPTZ;
        RAISE NOTICE 'Coluna deslocamento_retorno_fim adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'abertura_os'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN abertura_os TIMESTAMPTZ;
        RAISE NOTICE 'Coluna abertura_os adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'liberacao_os'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN liberacao_os TIMESTAMPTZ;
        RAISE NOTICE 'Coluna liberacao_os adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'observacoes_gerais'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN observacoes_gerais TEXT;
        RAISE NOTICE 'Coluna observacoes_gerais adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'houve_paralisacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN houve_paralisacao BOOLEAN;
        RAISE NOTICE 'Coluna houve_paralisacao adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'motivo_paralisacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN motivo_paralisacao TEXT;
        RAISE NOTICE 'Coluna motivo_paralisacao adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'tempo_paralisacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN tempo_paralisacao TEXT;
        RAISE NOTICE 'Coluna tempo_paralisacao adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'coi_solicitacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN coi_solicitacao TIMESTAMPTZ;
        RAISE NOTICE 'Coluna coi_solicitacao adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'coi_autorizacao'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN coi_autorizacao TIMESTAMPTZ;
        RAISE NOTICE 'Coluna coi_autorizacao adicionada';
    END IF;

    -- GPS
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_inicio_lat'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_inicio_lat DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_inicio_lat adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_inicio_lng'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_inicio_lng DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_inicio_lng adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_inicio_accuracy'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_inicio_accuracy DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_inicio_accuracy adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_fim_lat'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_fim_lat DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_fim_lat adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_fim_lng'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_fim_lng DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_fim_lng adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'deslocamento_fim_accuracy'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN deslocamento_fim_accuracy DOUBLE PRECISION;
        RAISE NOTICE 'Coluna deslocamento_fim_accuracy adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'atividade_inicio_lat'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN atividade_inicio_lat DOUBLE PRECISION;
        RAISE NOTICE 'Coluna atividade_inicio_lat adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'atividade_inicio_lng'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN atividade_inicio_lng DOUBLE PRECISION;
        RAISE NOTICE 'Coluna atividade_inicio_lng adicionada';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'registros_diarios' 
        AND column_name = 'atividade_inicio_accuracy'
    ) THEN
        ALTER TABLE public.registros_diarios 
        ADD COLUMN atividade_inicio_accuracy DOUBLE PRECISION;
        RAISE NOTICE 'Coluna atividade_inicio_accuracy adicionada';
    END IF;

END $$;

-- Comentário descritivo para cada nova coluna
COMMENT ON COLUMN public.registros_diarios.encarregado2 IS 'Segundo encarregado da equipe';
COMMENT ON COLUMN public.registros_diarios.encarregado3 IS 'Terceiro encarregado da equipe';
COMMENT ON COLUMN public.registros_diarios.encarregado4 IS 'Quarto encarregado da equipe';
COMMENT ON COLUMN public.registros_diarios.disponibilidade IS 'Disponibilidade da equipe';
COMMENT ON COLUMN public.registros_diarios.ordem_sap IS 'Número da ordem SAP';
COMMENT ON COLUMN public.registros_diarios.descricao IS 'Descrição detalhada da atividade';
COMMENT ON COLUMN public.registros_diarios.equipamento_automacao IS 'Equipamento de automação (quando local é EQUIPAMENTO AUTOMAÇÃO RD)';
COMMENT ON COLUMN public.registros_diarios.retorno_programacao IS 'Retorno da programação da atividade';
COMMENT ON COLUMN public.registros_diarios.justificativa_retorno IS 'Justificativa do retorno da programação';
