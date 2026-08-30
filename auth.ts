"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema, realtorApplicationSchema } from "@/lib/validations";

export async function signIn(formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/login?error=${encodeURIComponent("Enter a valid email and password")}`);
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  if (profile?.role === "admin") redirect("/admin");
  if (profile?.role === "realtor") redirect("/realtor");
  redirect("/");
}

export async function signUp(formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const message = parsed.error.errors[0]?.message ?? "Check the form and try again";
    redirect(`/register?error=${encodeURIComponent(message)}`);
  }

  const supabase = createClient();
  const { full_name, email, password, phone } = parsed.data;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, phone, role: "client" } },
  });

  if (error) {
    redirect(`/register?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/login?message=${encodeURIComponent("Account created — check your email to confirm, then sign in.")}`);
}

export async function applyAsRealtor(formData: FormData) {
  const parsed = realtorApplicationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const message = parsed.error.errors[0]?.message ?? "Check the form and try again";
    redirect(`/realtor-application?error=${encodeURIComponent(message)}`);
  }

  const supabase = createClient();
  const { full_name, email, password, phone, bio } = parsed.data;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, phone, role: "realtor" } },
  });

  if (error || !data.user) {
    redirect(`/realtor-application?error=${encodeURIComponent(error?.message ?? "Something went wrong")}`);
  }

  // realtor_profiles.status defaults to 'pending' — an admin must approve
  // the account from /admin/realtors before the dashboard unlocks.
  const { error: profileError } = await supabase.from("realtor_profiles").insert({
    id: data.user!.id,
    bio: bio || null,
  });

  if (profileError) {
    redirect(`/realtor-application?error=${encodeURIComponent(profileError.message)}`);
  }

  redirect(
    `/login?message=${encodeURIComponent(
      "Application received — an admin will review your details and approve dashboard access."
    )}`
  );
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
