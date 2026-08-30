import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { leadSchema } from "@/lib/validations";

/**
 * POST /api/leads
 * Example Route Handler for external integrations (e.g. a landing page
 * hosted elsewhere, or a WhatsApp/Meta lead-ads webhook) that need to push
 * a lead into Brimpace without going through the in-app form. Internal
 * pages use the submitLead Server Action directly instead — see
 * lib/actions/leads.ts.
 */
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = leadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = createClient();
  const { property_id, ...rest } = parsed.data;

  const { error } = await supabase.from("leads").insert({
    ...rest,
    property_id: property_id || null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
