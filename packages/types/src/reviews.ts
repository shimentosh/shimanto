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
  /** When it was approved (or written, for older rows). */
  date: z.string(),
});
export type PublicReview = z.infer<typeof PublicReviewSchema>;

/** A product's approved reviews, newest first, with the average of their ratings. */
export const ProductReviewsSchema = z.object({
  count: z.number().int(),
  /** Average rating to one decimal, or null with no reviews. */
  average: z.number().nullable(),
  reviews: z.array(PublicReviewSchema),
});
export type ProductReviews = z.infer<typeof ProductReviewsSchema>;

/** A review in the admin, with who wrote it and about what. */
export const AdminReviewSchema = CustomerReviewSchema.extend({
  approvedAt: z.string().nullable(),
  product: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  customer: z.object({ id: z.string(), email: z.string(), name: z.string().nullable() }),
});
export type AdminReview = z.infer<typeof AdminReviewSchema>;

export const ReviewStatusInputSchema = z.object({ status: ReviewStatusSchema });
export type ReviewStatusInput = z.infer<typeof ReviewStatusInputSchema>;
