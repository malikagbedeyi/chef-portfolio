"use client";

import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SortableList } from "@/components/ui/SortableList";

type Row = { id: string; text: string };

/** An editable, reorderable list of short lines ("What's included"). */
export function StringListField({
  value,
  onChange,
  addLabel = "Add a line",
  placeholder = "Type here…",
}: {
  value: string[];
  onChange: (v: string[]) => void;
  addLabel?: string;
  placeholder?: string;
}) {
  const rows: Row[] = value.map((text, i) => ({ id: String(i), text }));
  const setText = (i: number, text: string) => onChange(value.map((v, j) => (j === i ? text : v)));
  return (
    <div className="flex flex-col gap-2">
      <SortableList
        items={rows}
        getId={(r) => r.id}
        label="List items"
        gap="gap-2"
        onReorder={(_ids, next) => onChange(next.map((r) => r.text))}
        renderItem={(r, { handle }) => (
          <div className="flex items-center gap-1">
            {handle}
            <Input value={r.text} onChange={(e) => setText(Number(r.id), e.target.value)} placeholder={placeholder} aria-label={`Line ${Number(r.id) + 1}`} />
            <button type="button" aria-label="Remove this line" onClick={() => onChange(value.filter((_, j) => j !== Number(r.id)))} className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-700">
              <Trash2 className="size-4" />
            </button>
          </div>
        )}
      />
      <div>
        <Button variant="secondary" size="sm" onClick={() => onChange([...value, ""])}>
          <Plus className="size-4" /> {addLabel}
        </Button>
      </div>
    </div>
  );
}
