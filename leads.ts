"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { leadSchema } from "@/lib/validations";
import type { LeadStatus } from "@/lib/types";

export async function submitLead(formData: FormData) {
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Please fill in your name and a valid email address." };
  }

  const supabase = createClient();
  const { property_id, ...rest } = parsed.data;

  const { error } = await supabase.from("leads").insert({
    ...rest,
    property_id: property_id || null,
  });

  if (error) {
    return { error: "Something went wrong sending your enquiry. Please try again." };
  }

  revalidatePath("/admin/leads");
  return { success: true };
}

export async function assignLead(leadId: string, realtorId: string) {
  const supabase = createClient();
  await supabase.from("leads").update({ assigned_realtor_id: realtorId, status: "contacted" }).eq("id", leadId);
  revalidatePath("/admin/leads");
  revalidatePath("/realtor/leads");
}

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  const supabase = createClient();
  await supabase.from("leads").update({ status }).eq("id", leadId);
  revalidatePath("/admin/leads");
  revalidatePath("/realtor/leads");
}
