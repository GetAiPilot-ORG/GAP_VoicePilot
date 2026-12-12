import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { supabaseAdmin as defaultSupabase } from '../config/supabase';

export const demoContextRouter = Router();

export type AuthCheckResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

function safeCompareSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Fail-closed header-only authentication for /api/v1/demo-context.
 * URL query-string secrets are explicitly rejected to prevent log leakage.
 */
export function verifyDemoContextAuth(
  req: Pick<Request, 'headers' | 'query'>,
  env: NodeJS.ProcessEnv = process.env
): AuthCheckResult {
  const expected = (env.DEMO_CONTEXT_SECRET || env.VOMYRA_BRIDGE_SECRET || '').trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: 'Demo context authentication secret is not configured',
    };
  }

  // Never allow secrets via query parameters (they leak into reverse-proxy & access logs)
  if (req.query && 'secret' in req.query) {
    return {
      ok: false,
      status: 401,
      error: 'Secrets in URL query parameters are forbidden; pass via x-demo-secret or Authorization header',
    };
  }

  const headerSecret = String(req.headers['x-demo-secret'] || '').trim();
  const authHeader = String(req.headers.authorization || '').trim();
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';

  const provided = headerSecret || bearerToken;
  if (!provided || !safeCompareSecret(provided, expected)) {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized demo context request',
    };
  }

  return { ok: true };
}

export function buildPhoneCandidates(rawPhone: string): string[] {
  const cleaned = rawPhone.replace(/[^\d+]/g, '').trim();
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 7) return [];

  const candidates = new Set<string>();
  if (cleaned) candidates.add(cleaned);
  candidates.add(digits);
  candidates.add(`+${digits}`);

  if (digits.length === 10) {
    candidates.add(`+91${digits}`);
    candidates.add(`91${digits}`);
  } else if (digits.length > 10) {
    const last10 = digits.slice(-10);
    candidates.add(last10);
    candidates.add(`+91${last10}`);
    candidates.add(`91${last10}`);
  }

  return Array.from(candidates);
}

export interface DemoContextRecord {
  id: string;
  call_id?: string | null;
  customer_name: string;
  business_name: string;
  niche: string;
  services?: string | null;
  goal: string;
  language: string;
  status: string;
  created_at: string;
}

export interface DemoContextLookupDeps {
  findActiveDemo: (params: {
    callId?: string;
    demoId?: string;
    phoneCandidates?: string[];
    sinceIso: string;
  }) => Promise<{ data: DemoContextRecord | null; error: { message: string } | null }>;
  env?: NodeJS.ProcessEnv;
}

const defaultDeps: DemoContextLookupDeps = {
  async findActiveDemo({ callId, demoId, phoneCandidates, sinceIso }) {
    let query = defaultSupabase
      .from('voice_demo_calls')
      .select('id, call_id, customer_name, business_name, niche, services, goal, language, status, created_at')
      .in('status', ['initiated', 'reserved'])
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: false })
      .limit(1);

    if (callId) {
      query = query.eq('call_id', callId);
    } else if (demoId) {
      query = query.eq('id', demoId);
    } else if (phoneCandidates && phoneCandidates.length > 0) {
      query = query.in('phone_number', phoneCandidates);
    } else {
      return { data: null, error: null };
    }

    const { data, error } = await query.maybeSingle();
    return { data: (data as DemoContextRecord | null) || null, error };
  },
};

export function createDemoContextHandler(deps: DemoContextLookupDeps = defaultDeps) {
  return async function handleDemoContextLookup(req: Request, res: Response) {
    try {
      const auth = verifyDemoContextAuth(req, deps.env || process.env);
      if (!auth.ok) {
        return res.status(auth.status).json({ success: false, error: auth.error });
      }

      const callId = String(req.query.call_id || req.body?.call_id || '').trim();
      const demoId = String(req.query.demo_id || req.body?.demo_id || '').trim();
      const rawPhone = String(
        req.query.phone ||
        req.query.phone_number ||
        req.query.customer_number ||
        req.body?.phone ||
        req.body?.phone_number ||
        req.body?.customer_number ||
        ''
      ).trim();

      if (!callId && !demoId && !rawPhone) {
        return res.status(400).json({
          success: false,
          error: 'Provide call_id, demo_id, or phone',
        });
      }

      const phoneCandidates = !callId && !demoId ? buildPhoneCandidates(rawPhone) : undefined;
      if (!callId && !demoId && (!phoneCandidates || phoneCandidates.length === 0)) {
        return res.status(400).json({ success: false, error: 'Invalid phone number format' });
      }

      // Narrow active window (5 minutes) so stale sessions cannot be queried
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

      const { data, error } = await deps.findActiveDemo({
        callId: callId || undefined,
        demoId: !callId ? demoId || undefined : undefined,
        phoneCandidates,
        sinceIso: fiveMinutesAgo,
      });

      if (error) {
        console.warn('[DemoContext] Lookup error:', error.message);
        return res.status(503).json({
          success: false,
          error: 'Demo context lookup failed',
        });
      }

      if (!data) {
        return res.status(200).json({
          found: false,
          customer_name: 'Demo Visitor',
          business_name: null,
          niche: null,
          services: null,
          goal: 'General Inquiry & Demo',
          language: 'Hinglish',
          roleplay_brief: 'Ask the caller which business or industry they would like you to demonstrate today.',
        });
      }

      const roleplayBrief = [
        `Caller Name: ${data.customer_name}`,
        `Business Name: ${data.business_name}`,
        `Niche / Industry: ${data.niche}`,
        data.services ? `Primary Services: ${data.services}` : null,
        `Call Goal: ${data.goal}`,
        `Preferred Language: ${data.language}`,
      ]
        .filter(Boolean)
        .join(' | ');

      // Return ONLY safe niche context fields (never user_id, phone_number, email, or notes)
      return res.status(200).json({
        found: true,
        call_id: data.call_id || undefined,
        demo_id: data.id,
        customer_name: data.customer_name,
        business_name: data.business_name,
        niche: data.niche,
        services: data.services || '',
        goal: data.goal,
        language: data.language,
        roleplay_brief: roleplayBrief,
      });
    } catch (err: any) {
      console.error('[DemoContext] Unexpected error:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Failed to load demo context' });
    }
  };
}

const defaultHandler = createDemoContextHandler();

// Supports both GET (query params) and POST (JSON body) for Vomyra beforeCall apiRequest tools
demoContextRouter.get('/', defaultHandler);
demoContextRouter.post('/', defaultHandler);
