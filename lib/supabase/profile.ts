import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";

export async function getSessionProfile() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, school_id, preferred_lang, full_name")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { user, profile };
}
