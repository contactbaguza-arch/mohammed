import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";

export async function requireProfile() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" } as const;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, school_id, preferred_lang, full_name")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    return { error: "Profile not found" } as const;
  }

  return { profile } as const;
}

export async function requireAdmin() {
  const result = await requireProfile();
  if ("error" in result) {
    return result;
  }

  if (result.profile.role !== "school_admin") {
    return { error: "Forbidden" } as const;
  }

  return result;
}

export async function requireStudent() {
  const result = await requireProfile();
  if ("error" in result) {
    return result;
  }

  if (result.profile.role !== "student") {
    return { error: "Forbidden" } as const;
  }

  return result;
}
