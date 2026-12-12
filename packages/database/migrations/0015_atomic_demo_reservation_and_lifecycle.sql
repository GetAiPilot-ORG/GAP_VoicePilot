-- Migration: 0015_atomic_demo_reservation_and_lifecycle.sql
-- Adds atomic multi-instance concurrency reservation RPC, needs_reconciliation lifecycle state,
-- and unique Vomyra call_id indexing for voice_demo_calls.

-- 1. Expand allowed lifecycle statuses to include 'needs_reconciliation'
ALTER TABLE public.voice_demo_calls
  DROP CONSTRAINT IF EXISTS chk_voice_demo_calls_status;

ALTER TABLE public.voice_demo_calls
  ADD CONSTRAINT chk_voice_demo_calls_status
  CHECK (status IN ('reserved', 'queued', 'initiated', 'completed', 'failed', 'needs_reconciliation'));

-- 2. Rebuild partial unique indexes to also lock 'needs_reconciliation' (blocks duplicate redials)
DROP INDEX IF EXISTS public.uq_voice_demo_calls_active_user;
CREATE UNIQUE INDEX uq_voice_demo_calls_active_user
  ON public.voice_demo_calls (user_id)
  WHERE status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation');

DROP INDEX IF EXISTS public.uq_voice_demo_calls_active_phone;
CREATE UNIQUE INDEX uq_voice_demo_calls_active_phone
  ON public.voice_demo_calls (phone_number)
  WHERE status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation');

-- 3. Unique index on Vomyra call_id for strict per-call isolation & instant webhook sync
CREATE UNIQUE INDEX IF NOT EXISTS uq_voice_demo_calls_call_id
  ON public.voice_demo_calls (call_id)
  WHERE call_id IS NOT NULL;

-- 4. Atomic multi-instance reservation RPC (serialized via transaction-scoped advisory lock)
CREATE OR REPLACE FUNCTION public.reserve_voice_demo_call(
  p_user_id UUID,
  p_phone_number TEXT,
  p_customer_name TEXT,
  p_business_name TEXT,
  p_niche TEXT,
  p_services TEXT,
  p_goal TEXT,
  p_language TEXT,
  p_assistant_id TEXT,
  p_max_concurrent INT DEFAULT 3,
  p_active_window_seconds INT DEFAULT 90,
  p_max_duration_seconds INT DEFAULT 60
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_active_count INT;
  v_existing_user_id UUID;
  v_existing_phone_id UUID;
  v_demo_id UUID;
  v_now TIMESTAMPTZ := now();
  v_window_start TIMESTAMPTZ := v_now - make_interval(secs => GREATEST(30, p_active_window_seconds));
BEGIN
  -- Serialize reservation checks across all backend instances/processes atomically
  PERFORM pg_advisory_xact_lock(hashtext('voice_demo_calls_concurrency_lock'));

  -- 1. Check existing non-failed demo for this user
  SELECT id INTO v_existing_user_id
  FROM public.voice_demo_calls
  WHERE user_id = p_user_id
    AND status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation')
  LIMIT 1;

  IF v_existing_user_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'code', 'USER_ALREADY_USED',
      'demo_id', v_existing_user_id,
      'active_count', 0
    );
  END IF;

  -- 2. Check existing non-failed demo for this phone number
  SELECT id INTO v_existing_phone_id
  FROM public.voice_demo_calls
  WHERE phone_number = p_phone_number
    AND status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation')
  LIMIT 1;

  IF v_existing_phone_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'code', 'PHONE_ALREADY_USED',
      'demo_id', v_existing_phone_id,
      'active_count', 0
    );
  END IF;

  -- 3. Count currently active calls across all instances within active window
  SELECT COUNT(*)::INT INTO v_active_count
  FROM public.voice_demo_calls
  WHERE status IN ('reserved', 'initiated')
    AND COALESCE(started_at, created_at) >= v_window_start;

  IF v_active_count >= GREATEST(1, p_max_concurrent) THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'code', 'CONCURRENCY_LIMIT_REACHED',
      'demo_id', null,
      'active_count', v_active_count
    );
  END IF;

  -- 4. Insert atomic reservation inside the same locked transaction
  INSERT INTO public.voice_demo_calls (
    user_id,
    phone_number,
    customer_name,
    business_name,
    niche,
    services,
    goal,
    language,
    assistant_id,
    status,
    provider,
    max_duration_seconds,
    created_at,
    updated_at
  )
  VALUES (
    p_user_id,
    p_phone_number,
    p_customer_name,
    p_business_name,
    p_niche,
    p_services,
    p_goal,
    p_language,
    p_assistant_id,
    'reserved',
    'vomyra',
    GREATEST(30, LEAST(90, p_max_duration_seconds)),
    v_now,
    v_now
  )
  RETURNING id INTO v_demo_id;

  RETURN jsonb_build_object(
    'allowed', true,
    'code', 'RESERVED',
    'demo_id', v_demo_id,
    'active_count', v_active_count + 1
  );
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_voice_demo_call(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, INT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_voice_demo_call(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INT, INT, INT) TO service_role;
