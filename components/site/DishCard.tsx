import Link from "next/link";
import { MediaImage } from "@/components/ui/MediaImage";
import type { DishView } from "@/lib/data";
import { cn } from "@/lib/cn";

/** A dish: big photo, name, and a quiet reveal of the description on hover. */
export function DishCard({ dish, className, sizes = "(max-width: 640px) 78vw, 360px", href }: { dish: Pick<DishView, "name" | "slug" | "description" | "dietary" | "isSignature" | "media">; className?: string; sizes?: string; href?: string | null }) {
  const inner = (
    <>
      <div className="relative aspect-[4/5] overflow-hidden rounded-theme-lg bg-border">
        {dish.media && <MediaImage media={dish.media} sizes={sizes} className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
        {dish.isSignature && (
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1c1a17]">Signature</span>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-3 p-5 text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:translate-y-0 max-md:opacity-100">
          <p className="line-clamp-3 text-[0.9rem] leading-relaxed text-white/90">{dish.description}</p>
        </div>
      </div>
      <div className="px-1 pt-4">
        <h3 className="text-[1.3rem] leading-snug">{dish.name}</h3>
        {dish.dietary.length > 0 && (
          <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{dish.dietary.join(" · ")}</p>
        )}
      </div>
    </>
  );
  const cls = cn("group block text-left", className);
  return href === null ? <div className={cls}>{inner}</div> : <Link href={href ?? `/menus/${dish.slug}`} className={cls}>{inner}</Link>;
}
