import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");

const supabase = createClient(url, serviceKey);

async function test() {
  console.log("Testing Supabase connection...");
  const { data: profiles, error: pErr } = await supabase.from("profiles").select("id").limit(1);
  console.log("Profiles check:", { profiles, pErr });
}

test();
