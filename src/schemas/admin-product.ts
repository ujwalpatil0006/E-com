import { z } from "zod";

const allowedImageHosts = new Set([
  "images.unsplash.com",
  "plus.unsplash.com",
  "res.cloudinary.com",
]);

const imageUrl = z.string().url().refine((value) => {
  try {
    return allowedImageHosts.has(new URL(value).hostname);
  } catch {
    return false;
  }
}, "Use an Unsplash or Cloudinary image URL.");

const variantSchema = z.object({
  id: z.string().optional(),
  sku: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "SKUs can use letters, numbers, dashes and underscores"),
  size: z.string().trim().max(32).optional().or(z.literal("")),
  color: z.string().trim().max(40).optional().or(z.literal("")),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #6d28d9")
    .optional()
    .or(z.literal("")),
  price: z.number().int().min(0).max(100_000_000),
  stock: z.number().int().min(0).max(1_000_000),
  isActive: z.boolean().default(true),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by dashes"),
  description: z.string().trim().min(20).max(8000),
  shortDescription: z.string().trim().max(280).optional().or(z.literal("")),
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  basePrice: z.number().int().min(0).max(100_000_000),
  compareAtPrice: z.number().int().min(0).max(100_000_000).nullable().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  features: z.array(z.string().trim().min(1).max(300)).max(30).default([]),
  specs: z.record(z.string().trim().min(1).max(80), z.string().trim().max(300)).optional(),
  warranty: z.string().trim().max(160).optional().or(z.literal("")),
  images: z
    .array(
      z.object({
        url: imageUrl,
        alt: z.string().trim().max(200).optional().or(z.literal("")),
      }),
    )
    .min(1, "Add at least one image")
    .max(8),
  variants: z.array(variantSchema).min(1, "Add at least one variant").max(60),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;
