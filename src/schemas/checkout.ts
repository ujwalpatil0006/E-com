import { z } from "zod";

const phoneRegex = /^[6-9]\d{9}$/;
const postalCodeRegex = /^\d{6}$/;

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutAddressSchema = z.object({
  label: z.string().max(40).optional(),
  fullName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().trim().min(4).max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().regex(postalCodeRegex, "Enter a valid 6-digit PIN code"),
  country: z.string().trim().max(80).optional(),
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = z
  .object({
    items: z.array(checkoutItemSchema).min(1).max(30),
    addressId: z.string().min(1).optional(),
    address: checkoutAddressSchema.optional(),
    couponCode: z.string().trim().max(40).optional(),
    paymentMethod: z.enum(["RAZORPAY", "COD"]),
  })
  .refine((data) => Boolean(data.addressId || data.address), {
    message: "Select or add a delivery address",
    path: ["address"],
  });

export const previewSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(30),
  couponCode: z.string().trim().max(40).optional(),
});

export const verifySchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  razorpayPaymentId: z.string().trim().max(120).optional(),
  razorpaySignature: z.string().trim().max(250).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutAddress = z.infer<typeof checkoutAddressSchema>;
