import "server-only";
import { prisma } from "@/lib/prisma";
import { UserError } from "@/server/actions/_helpers";

/** Make sure a photo picked in a form still exists in the Media Library. Empty means "no photo". */
export async function checkMedia(id: string | null | undefined, field: string): Promise<string | null> {
  if (!id) return null;
  const found = await prisma.media.findUnique({ where: { id }, select: { id: true } });
  if (!found) throw new UserError("That photo is no longer in your Media Library. Please choose another.", { [field]: "Please choose another photo." });
  return found.id;
}

/** Empty text is stored as "nothing" so the website can leave the line out. */
export const orNull = (s: string): string | null => (s.trim() === "" ? null : s.trim());
