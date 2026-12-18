import { z } from "zod";

export const mediaDetailsSchema = z.object({
  id: z.string().min(1),
  alt: z.string().trim().max(300, "Please keep this under 300 characters.").default(""),
  caption: z.string().trim().max(500).nullable().optional(),
  credit: z.string().trim().max(200).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  focalX: z.number().min(0).max(100),
  focalY: z.number().min(0).max(100),
});
export type MediaDetailsInput = z.input<typeof mediaDetailsSchema>;

export const uploadRequestSchema = z.object({
  filename: z.string().min(1).max(300),
  type: z.string().min(1).max(100),
  size: z.number().int().positive(),
});

export const finalizeUploadSchema = z.object({
  filename: z.string().min(1).max(300),
  replaceId: z.string().nullable().optional(),
  result: z.object({
    secure_url: z.string().url(),
    public_id: z.string().min(1),
    resource_type: z.string(),
    format: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    duration: z.number().optional(),
    bytes: z.number().optional(),
  }),
});
