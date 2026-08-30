"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { propertySchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

function parseListField(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function createProperty(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = propertySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { features, image_urls, ...rest } = parsed.data;
  const slug = slugify(parsed.data.title);

  const { data: property, error } = await supabase
    .from("properties")
    .insert({
      ...rest,
      size_sqm: rest.size_sqm === "" ? null : rest.size_sqm,
      bedrooms: rest.bedrooms === "" ? null : rest.bedrooms,
      bathrooms: rest.bathrooms === "" ? null : rest.bathrooms,
      slug,
      features: parseListField(features),
      listed_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  const imageUrls = parseListField(image_urls);
  if (imageUrls.length > 0 && property) {
    await supabase.from("property_images").insert(
      imageUrls.map((url, index) => ({
        property_id: property.id,
        url,
        sort_order: index,
      }))
    );
  }

  revalidatePath("/admin/properties");
  revalidatePath("/realtor/properties");
  revalidatePath("/properties");
  redirect("/admin/properties");
}

export async function updateProperty(propertyId: string, formData: FormData) {
  const supabase = createClient();
  const parsed = propertySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { features, image_urls, ...rest } = parsed.data;

  const { error } = await supabase
    .from("properties")
    .update({
      ...rest,
      size_sqm: rest.size_sqm === "" ? null : rest.size_sqm,
      bedrooms: rest.bedrooms === "" ? null : rest.bedrooms,
      bathrooms: rest.bathrooms === "" ? null : rest.bathrooms,
      features: parseListField(features),
    })
    .eq("id", propertyId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/properties");
  revalidatePath("/realtor/properties");
  revalidatePath("/properties");
  redirect("/admin/properties");
}

export async function deleteProperty(propertyId: string) {
  const supabase = createClient();
  await supabase.from("properties").delete().eq("id", propertyId);
  revalidatePath("/admin/properties");
  revalidatePath("/properties");
}
