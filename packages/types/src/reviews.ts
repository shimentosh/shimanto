import { z } from 'zod';

/**
 * Product reviews. A customer who owns a product writes one review of it from the portal; it
 * waits as PENDING until an admin approves it, and only APPROVED reviews are public. Editing an
 * approved review sends it back to PENDING. HIDDEN keeps it off the site without deleting it.
 */
export const ReviewStatusSchema = z.enum(['PENDING', 'APPROVED', 'HIDDEN']);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const ReviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Pick a rating').max(5),
  body: z
    .string()
    .trim()
    .min(10, 'Tell people a little more (10+ characters)')
    .max(1500, 'Keep it under 1,500 characters'),
  /** The name shown with the review, e.g. "Nadia K.". */
  displayName: z.string().trim().min(2, 'Add the name to show').max(60),
  /** Optional line under the name, e.g. "History channel on YouTube". */
  headline: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v ? v : undefined)),
});
export type ReviewInput = z.input<typeof ReviewInputSchema>;

/** The customer's own review, as the portal shows it. */
export const CustomerReviewSchema = z.object({
  id: z.string(),
  rating: z.number().int(),
  body: z.string(),
  displayName: z.string(),
  headline: z.string().nullable(),
  status: ReviewStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CustomerReview = z.infer<typeof CustomerReviewSchema>;

/** One approved review on the site: no email, no customer id. */
export const PublicReviewSchema = z.object({
  id: z.string(),
  rating: z.number().int(),
  body: z.string(),
  displayName: z.string(),
  headline: z.string().nullable(),
  /** When it was approved (or written, for older rows). Added reviews: when it was given. */
  date: z.string(),
  /** Written in the portal by a customer who owns the product. */
  verified: z.boolean(),
  /** Where an admin-added review was given, e.g. "Facebook". Null for portal reviews. */
  source: z.string().nullable(),
});
export type PublicReview = z.infer<typeof PublicReviewSchema>;

/** A product's approved reviews, newest first, with the average of their ratings. */
export const ProductReviewsSchema = z.object({
  count: z.number().int(),
  /** Average rating to one decimal, or null with no reviews. */
  average: z.number().nullable(),
  /** How many approved reviews gave 1, 2, 3, 4 and 5 stars (index 0 = 1 star). */
  breakdown: z.array(z.number().int()).length(5).optional(),
  reviews: z.array(PublicReviewSchema),
});
export type ProductReviews = z.infer<typeof ProductReviewsSchema>;

/** A review in the admin, with who wrote it and about what. */
export const AdminReviewSchema = CustomerReviewSchema.extend({
  approvedAt: z.string().nullable(),
  product: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  /** The customer who wrote it in the portal; null for reviews an admin added. */
  customer: z.object({ id: z.string(), email: z.string(), name: z.string().nullable() }).nullable(),
  /** Where an admin-added review was given ("Facebook", "WhatsApp", "Email"…). */
  source: z.string().nullable(),
});
export type AdminReview = z.infer<typeof AdminReviewSchema>;

export const ReviewStatusInputSchema = z.object({ status: ReviewStatusSchema });

/** A past date (YYYY-MM-DD or ISO): when the review was really given. */
const ReviewDateSchema = z
  .string()
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Use a date like 2026-11-02')
  .refine((v) => Date.parse(v) <= Date.now() + 86_400_000, 'The date can’t be in the future');

/**
 * A real review someone gave elsewhere (Facebook, WhatsApp, email…), added by an admin. It's
 * shown with its source ("via Facebook") and never as a verified buyer.
 */
export const AdminReviewInputSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(3).max(1500),
  displayName: z.string().trim().min(2).max(60),
  headline: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v ? v : undefined)),
  source: z.string().trim().min(2, 'Say where it was given, e.g. Facebook').max(40),
  /** When it was given. Default: today. */
  date: ReviewDateSchema.optional(),
  /** Default APPROVED (shown right away). */
  status: ReviewStatusSchema.default('APPROVED'),
});
export type AdminReviewInput = z.input<typeof AdminReviewInputSchema>;

/** Status for any review; the wording, name, source and date only for reviews an admin added. */
export const AdminReviewUpdateSchema = z.object({
  status: ReviewStatusSchema.optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  body: z.string().trim().min(3).max(1500).optional(),
  displayName: z.string().trim().min(2).max(60).optional(),
  headline: z.string().trim().max(80).nullish(),
  source: z.string().trim().min(2).max(40).optional(),
  date: ReviewDateSchema.optional(),
});
export type AdminReviewUpdate = z.input<typeof AdminReviewUpdateSchema>;
export type ReviewStatusInput = z.infer<typeof ReviewStatusInputSchema>;
