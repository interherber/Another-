import { z } from "zod";

export const propertySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  property_type: z.enum(["land", "residential", "commercial", "mixed_use"]),
  status: z.enum(["available", "reserved", "sold"]).default("available"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  size_sqm: z.coerce.number().optional().or(z.literal("")),
  bedrooms: z.coerce.number().optional().or(z.literal("")),
  bathrooms: z.coerce.number().optional().or(z.literal("")),
  features: z.string().optional(), // comma-separated in the form, split before insert
  is_featured: z.coerce.boolean().optional(),
  image_urls: z.string().optional(), // comma or newline separated
});

export const leadSchema = z.object({
  full_name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional(),
  message: z.string().optional(),
  property_id: z.string().uuid().optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export const realtorApplicationSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().min(7, "A reachable phone number is required"),
  bio: z.string().optional(),
});

export const saleSchema = z.object({
  property_id: z.string().uuid(),
  client_name: z.string().min(2),
  client_email: z.string().email().optional().or(z.literal("")),
  client_phone: z.string().optional(),
  sale_price: z.coerce.number().positive(),
  payment_type: z.enum(["outright", "installment"]),
  sale_date: z.string().optional(),
  notes: z.string().optional(),
});
