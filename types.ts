export type UserRole = "admin" | "realtor" | "client";
export type RealtorStatus = "pending" | "active" | "suspended";
export type PropertyType = "land" | "residential" | "commercial" | "mixed_use";
export type PropertyStatus = "available" | "reserved" | "sold";
export type PaymentType = "outright" | "installment";
export type CommissionStatus = "pending" | "approved" | "paid";
export type LeadStatus = "new" | "contacted" | "qualified" | "closed" | "lost";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface RealtorProfile {
  id: string;
  license_number: string | null;
  bio: string | null;
  commission_rate: number;
  status: RealtorStatus;
  team_lead_id: string | null;
  last_sale_at: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, "full_name" | "email" | "phone">;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  property_type: PropertyType;
  status: PropertyStatus;
  price: number;
  address: string | null;
  city: string | null;
  state: string | null;
  size_sqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  features: string[];
  is_featured: boolean;
  listed_by: string | null;
  created_at: string;
  updated_at: string;
  property_images?: PropertyImage[];
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
}

export interface Lead {
  id: string;
  property_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  message: string | null;
  status: LeadStatus;
  assigned_realtor_id: string | null;
  created_at: string;
  updated_at: string;
  properties?: Pick<Property, "title" | "slug"> | null;
}

export interface Sale {
  id: string;
  property_id: string;
  realtor_id: string;
  client_name: string;
  client_email: string | null;
  client_phone: string | null;
  sale_price: number;
  payment_type: PaymentType;
  installment_deadline: string | null;
  penalty_applied: boolean;
  penalty_amount: number | null;
  commission_rate: number;
  commission_amount: number | null;
  commission_status: CommissionStatus;
  sale_date: string;
  notes: string | null;
  created_at: string;
  properties?: Pick<Property, "title"> | null;
  profiles?: Pick<Profile, "full_name"> | null;
}

export interface CommissionPayout {
  id: string;
  sale_id: string;
  realtor_id: string;
  amount: number;
  status: CommissionStatus;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface ActionResult {
  error?: string;
  fieldErrors?: Record<string, string[]>;
}
