import { z } from "zod";

const dishBase = {
  name: z.string().trim().min(2, "Please give the dish a name.").max(120, "Please keep the name under 120 characters."),
  categoryId: z.string().default(""),
  mediaId: z.string().nullable().default(null),
};

/** The small "Add a dish" dialog: just enough to get started. */
export const dishCreateSchema = z.object(dishBase);
export type DishCreateInput = z.input<typeof dishCreateSchema>;

export const dishSchema = z.object({
  id: z.string().min(1),
  ...dishBase,
  slug: z.string().trim().max(80, "Please keep the web address under 80 characters.").default(""),
  description: z.string().trim().min(3, "Please add a short description.").max(600, "Please keep this under 600 characters."),
  story: z.string().trim().max(3000, "Please keep this under 3,000 characters.").default(""),
  dietary: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  isSignature: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});
export type DishInput = z.input<typeof dishSchema>;

export const dishCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Please give the menu section a name.").max(80, "Please keep the name under 80 characters."),
  description: z.string().trim().max(400, "Please keep this under 400 characters.").default(""),
  isVisible: z.boolean().default(true),
});
export type DishCategoryInput = z.input<typeof dishCategorySchema>;

export const DIETARY_SUGGESTIONS = ["Vegetarian", "Vegan", "Gluten-free", "Dairy-free", "Nut-free", "Halal", "Spicy"];
