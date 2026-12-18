import { revalidateTag } from "next/cache";

/**
 * Expire cached public data right away, so a change in the dashboard shows on the live website
 * straight after saving. Safe in server actions and route handlers.
 */
export function invalidate(...tags: string[]) {
  for (const tag of new Set(tags)) {
    revalidateTag(tag, { expire: 0 });
  }
}
