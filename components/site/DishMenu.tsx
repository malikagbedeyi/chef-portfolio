"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DishCard } from "@/components/site/DishCard";
import { Reveal, useMotionAllowed } from "@/components/site/motion";
import type { DishCategoryView, DishView } from "@/lib/data";
import { cn } from "@/lib/cn";

/** The whole menu, grouped by category, with filter chips. */
export function DishMenu({ dishes, categories, showFilters }: { dishes: DishView[]; categories: DishCategoryView[]; showFilters: boolean }) {
  const [active, setActive] = useState("all");
  const allowed = useMotionAllowed();

  const groups = useMemo(() => {
    const list = categories
      .map((c) => ({ key: c.slug, name: c.name, description: c.description, dishes: dishes.filter((d) => d.category?.slug === c.slug) }))
      .filter((g) => g.dishes.length > 0);
    const loose = dishes.filter((d) => !d.category);
    if (loose.length) list.push({ key: "more", name: "More from the kitchen", description: null, dishes: loose });
    return list;
  }, [dishes, categories]);

  const visible = active === "all" ? groups : groups.filter((g) => g.key === active);

  return (
    <div>
      {showFilters && groups.length > 1 && (
        <Reveal className="-mx-5 mb-12 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Filter the menu" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            {[{ key: "all", name: "Everything" }, ...groups].map((g) => (
              <button
                key={g.key}
                role="tab"
                aria-selected={active === g.key}
                onClick={() => setActive(g.key)}
                className={cn(
                  "rounded-full border px-5 py-2 text-sm font-semibold transition",
                  active === g.key ? "border-primary bg-primary text-on-primary" : "border-border-strong/60 hover:border-text",
                )}
              >
                {g.name}
              </button>
            ))}
          </div>
        </Reveal>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: allowed ? 14 : 0 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-20"
        >
          {visible.map((g) => (
            <div key={g.key}>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
                <h3 className="text-3xl sm:text-4xl">{g.name}</h3>
                {g.description && <p className="max-w-md text-sm text-muted">{g.description}</p>}
              </div>
              <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {g.dishes.map((d) => (
                  <DishCard key={d.id} dish={d} sizes="(max-width: 640px) 92vw, (max-width: 1280px) 33vw, 300px" />
                ))}
              </div>
            </div>
          ))}
          {visible.length === 0 && <p className="text-center text-muted">The menu is being written. Please check back soon.</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
