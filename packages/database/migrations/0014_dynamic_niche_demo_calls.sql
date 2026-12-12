-- Migration: 0014_dynamic_niche_demo_calls.sql
-- Production-grade dynamic niche demo calls table with partial unique anti-abuse indexes,
-- retry-safe failure handling, concurrency tracking, and fast pre-call context lookup.

CREATE TABLE IF NOT EXISTS public.voice_demo_calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT 'Demo Visitor',
  business_name TEXT NOT NULL DEFAULT 'Custom Business',
  niche TEXT NOT NULL DEFAULT 'General Business',
  services TEXT,
  goal TEXT NOT NULL DEFAULT 'General Inquiry & Demo',
  language TEXT NOT NULL DEFAULT 'Hinglish',
  assistant_id TEXT,
  status TEXT NOT NULL DEFAULT 'reserved',
  call_id TEXT,
  provider TEXT NOT NULL DEFAULT 'vomyra',
  max_duration_seconds INT NOT NULL DEFAULT 60,
  notes TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure columns exist if 0003_voice_demo_calls.sql was applied previously
ALTER TABLE public.voice_demo_calls
  ADD COLUMN IF NOT EXISTS customer_name TEXT NOT NULL DEFAULT 'Demo Visitor',
  ADD COLUMN IF NOT EXISTS business_name TEXT NOT NULL DEFAULT 'Custom Business',
  ADD COLUMN IF NOT EXISTS niche TEXT NOT NULL DEFAULT 'General Business',
  ADD COLUMN IF NOT EXISTS services TEXT,
  ADD COLUMN IF NOT EXISTS goal TEXT NOT NULL DEFAULT 'General Inquiry & Demo',
  ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'Hinglish',
  ADD COLUMN IF NOT EXISTS assistant_id TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Replace strict UNIQUE (user_id) so failed dial attempts can safely retry
ALTER TABLE public.voice_demo_calls
  DROP CONSTRAINT IF EXISTS unique_user_demo_call;

-- Constrain allowed statuses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_voice_demo_calls_status'
      AND conrelid = 'public.voice_demo_calls'::regclass
  ) THEN
    ALTER TABLE public.voice_demo_calls
      ADD CONSTRAINT chk_voice_demo_calls_status
      CHECK (status IN ('reserved', 'queued', 'initiated', 'completed', 'failed'));
  END IF;
END $$;

-- Partial unique index: 1 active/completed free demo call per user (failed rows allow retry)
CREATE UNIQUE INDEX IF NOT EXISTS uq_voice_demo_calls_active_user
  ON public.voice_demo_calls (user_id)
  WHERE status IN ('reserved', 'queued', 'initiated', 'completed');

-- Partial unique index: 1 active/completed free demo call per phone number (prevents multi-account phone spam)
CREATE UNIQUE INDEX IF NOT EXISTS uq_voice_demo_calls_active_phone
  ON public.voice_demo_calls (phone_number)
  WHERE status IN ('reserved', 'queued', 'initiated', 'completed');

-- Index for fast concurrency gate checks (active calls within last 90s)
CREATE INDEX IF NOT EXISTS idx_voice_demo_calls_status_started
  ON public.voice_demo_calls (status, started_at DESC)
  WHERE status IN ('reserved', 'initiated');

-- Index for fast beforeCall webhook lookup by phone number
CREATE INDEX IF NOT EXISTS idx_voice_demo_calls_phone_created
  ON public.voice_demo_calls (phone_number, created_at DESC);

-- Enable RLS
ALTER TABLE public.voice_demo_calls ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read only their own demo call records
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'voice_demo_calls'
      AND policyname = 'Users can select own demo calls'
  ) THEN
    CREATE POLICY "Users can select own demo calls"
      ON public.voice_demo_calls
      FOR SELECT
      USING ((select auth.uid()) = user_id);
  END IF;
END $$;
