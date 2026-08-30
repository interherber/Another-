"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { RealtorStatus } from "@/lib/types";

export async function setRealtorStatus(realtorId: string, status: RealtorStatus) {
  const supabase = createClient();
  const { error } = await supabase.from("realtor_profiles").update({ status }).eq("id", realtorId);
  if (error) return { error: error.message };
  revalidatePath("/admin/realtors");
  return { success: true };
}

export async function updateCommissionRate(realtorId: string, formData: FormData) {
  const rate = Number(formData.get("commission_rate"));
  if (Number.isNaN(rate) || rate < 0 || rate > 100) {
    return { error: "Commission rate must be a number between 0 and 100." };
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("realtor_profiles")
    .update({ commission_rate: rate })
    .eq("id", realtorId);

  if (error) return { error: error.message };
  revalidatePath("/admin/realtors");
  return { success: true };
}
