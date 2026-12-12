-- Migration: 0016_anonymous_phone_only_ai_demo.sql
-- Enables anonymous, mobile-number-only one-free-demo enforcement on /ai-demo
-- while preserving authenticated user_id enforcement elsewhere and the global
-- MAX_CONCURRENT_DEMO_CALLS = 3 atomic concurrency cap.
--
-- Security notes:
-- - RLS policy on public.voice_demo_calls uses ((select auth.uid()) = user_id).
--   Rows with user_id IS NULL evaluate to UNKNOWN (denied) for anon & authenticated roles,
--   so anonymous demo rows remain readable/writable ONLY via server-side service_role.
-- - Normalized E.164 phone_number is the permanent server-side identity across browsers,
--   Incognito sessions, cookie clears, and repeated submissions.

-- 1. Allow nullable user_id for anonymous /ai-demo registrations
ALTER TABLE public.voice_demo_calls
  ALTER COLUMN user_id DROP NOT NULL;

-- 2. Keep user-level partial unique index scoped strictly to authenticated rows (user_id IS NOT NULL)
DROP INDEX IF EXISTS public.uq_voice_demo_calls_active_user;
CREATE UNIQUE INDEX uq_voice_demo_calls_active_user
  ON public.voice_demo_calls (user_id)
  WHERE user_id IS NOT NULL
    AND status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation');

-- 3. Preserve permanent mobile-number-level partial unique index across ALL flows (authenticated + anonymous)
-- Failed deterministic rows remain excluded so a failed pre-dial attempt does not burn a visitor's free demo.
DROP INDEX IF EXISTS public.uq_voice_demo_calls_active_phone;
CREATE UNIQUE INDEX uq_voice_demo_calls_active_phone
  ON public.voice_demo_calls (phone_number)
  WHERE status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation');

-- 4. Update atomic multi-instance reservation RPC to support both:
--    - Authenticated calls (p_user_id IS NOT NULL): enforces user_id + phone_number + concurrency cap
--    - Anonymous /ai-demo calls (p_user_id IS NULL): enforces normalized E.164 phone_number + concurrency cap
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
  v_existing_phone_status TEXT;
  v_existing_phone_created_at TIMESTAMPTZ;
  v_demo_id UUID;
  v_phone TEXT := btrim(COALESCE(p_phone_number, ''));
  v_now TIMESTAMPTZ := now();
  v_window_start TIMESTAMPTZ := v_now - make_interval(secs => GREATEST(30, p_active_window_seconds));
BEGIN
  IF v_phone = '' THEN
    RAISE EXCEPTION 'phone_number is required for demo reservation';
  END IF;

  -- Serialize reservation checks atomically across all backend instances/processes
  PERFORM pg_advisory_xact_lock(hashtext('voice_demo_calls_concurrency_lock'));

  -- 1. Check existing non-failed demo for authenticated user (skipped for anonymous p_user_id IS NULL)
  IF p_user_id IS NOT NULL THEN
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
  END IF;

  -- 2. Permanent mobile-number-based one-free-demo enforcement across all sessions/browsers/devices
  SELECT id, status, created_at
  INTO v_existing_phone_id, v_existing_phone_status, v_existing_phone_created_at
  FROM public.voice_demo_calls
  WHERE phone_number = v_phone
    AND status IN ('reserved', 'queued', 'initiated', 'completed', 'needs_reconciliation')
  LIMIT 1;

  IF v_existing_phone_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'code', 'PHONE_ALREADY_USED',
      'demo_id', v_existing_phone_id,
      'existing_status', v_existing_phone_status,
      'existing_created_at', v_existing_phone_created_at,
      'active_count', 0
    );
  END IF;

  -- 3. Enforce global concurrency limit across all instances & routes (authenticated + anonymous)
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
    v_phone,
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
