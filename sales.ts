"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saleSchema } from "@/lib/validations";

/**
 * Records a sale for the currently signed-in realtor. Commission is looked
 * up from that realtor's OWN commission_rate and applied to this sale only
 * — there is no upline/downline override calculated here or anywhere else
 * in the app. See supabase/migrations/0003_realtor_profiles.sql.
 */
export async function recordSale(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = saleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Check the sale details and try again." };
  }

  const { data: realtorProfile } = await supabase
    .from("realtor_profiles")
    .select("commission_rate, status")
    .eq("id", user.id)
    .single();

  if (!realtorProfile || realtorProfile.status !== "active") {
    return { error: "Only active realtors can record sales." };
  }

  const { client_email, ...rest } = parsed.data;

  const { error } = await supabase.from("sales").insert({
    ...rest,
    client_email: client_email || null,
    realtor_id: user.id,
    commission_rate: realtorProfile.commission_rate,
    sale_date: rest.sale_date || new Date().toISOString().slice(0, 10),
  });

  if (error) {
    return { error: error.message };
  }

  // Mark the property sold so it drops out of public "available" listings.
  await supabase.from("properties").update({ status: "sold" }).eq("id", rest.property_id);

  revalidatePath("/realtor/commissions");
  revalidatePath("/admin/sales");
  revalidatePath("/properties");
  return { success: true };
}

/**
 * Applies the 5% late-installment penalty for a sale whose 40-day
 * installment deadline has passed without being marked paid off.
 * Admin-triggered (or wire this to a scheduled job later).
 */
export async function applyInstallmentPenalty(saleId: string) {
  const supabase = createClient();
  const { data: sale } = await supabase.from("sales").select("sale_price").eq("id", saleId).single();
  if (!sale) return { error: "Sale not found." };

  const penaltyAmount = Math.round(sale.sale_price * 0.05);

  const { error } = await supabase
    .from("sales")
    .update({ penalty_applied: true, penalty_amount: penaltyAmount })
    .eq("id", saleId);

  if (error) return { error: error.message };
  revalidatePath("/admin/sales");
  return { success: true };
}

export async function updateCommissionPayoutStatus(saleId: string, status: "pending" | "approved" | "paid") {
  const supabase = createClient();
  await supabase
    .from("sales")
    .update({ commission_status: status })
    .eq("id", saleId);
  revalidatePath("/admin/sales");
  revalidatePath("/realtor/commissions");
}
