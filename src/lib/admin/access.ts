import { createClient } from "@/lib/supabase/server";

export async function getAgencySession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null };
  const role: string | undefined = profile?.role;
  return { supabase, user, role, isStaff: role === "admin" || role === "advisor", isAdmin: role === "admin" };
}

export function adminResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
