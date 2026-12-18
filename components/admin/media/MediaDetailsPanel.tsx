"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useFormContext, useWatch } from "react-hook-form";
import { AlertTriangle, Check, CheckCircle2, Copy, Replace, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SidePanel } from "@/components/ui/SidePanel";
import { TagsInput } from "@/components/ui/TagsInput";
import { Textarea } from "@/components/ui/Input";
import { TextField, FormField } from "@/components/ui/form";
import { Field } from "@/components/ui/Field";
import { ItemForm } from "@/components/admin/CollectionManager";
import { CropPreviews, FocalPointPicker } from "@/components/admin/media/FocalPointPicker";
import type { LibraryItem } from "@/components/ui/MediaPicker";
import { classifyFile, formatBytes, ACCEPT_ATTR } from "@/lib/media-types";
import { mediaDetailsSchema } from "@/lib/validators/media";
import { uploadFile } from "@/lib/upload-client";
import { notify, useActionForm } from "@/lib/use-action-form";
import { deleteMediaItem, getMediaUsage, saveMediaDetails } from "@/server/actions/media";
import type { MediaUse } from "@/lib/media-usage";

type Props = {
  item: LibraryItem | null;
  onClose: () => void;
  onChange: (item: LibraryItem) => void;
  onDeleted: (id: string) => void;
  tagSuggestions: string[];
};

const STORED_IN = { CLOUDINARY: "Cloudinary (online)", LOCAL: "On this computer (for testing)", EXTERNAL: "Another website" } as const;

function extOf(url: string): string {
  const m = /\.([a-z0-9]{2,5})(?:\?.*)?$/i.exec(url);
  return m ? m[1]!.toUpperCase() : "";
}

function duration(seconds: number | null): string {
  if (!seconds) return "";
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** The side panel for one file in the Media Library. */
export function MediaDetailsPanel({ item, onClose, onChange, onDeleted, tagSuggestions }: Props) {
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const formId = useId();
  // Keep showing the last file while the panel slides out.
  const [shown, setShown] = useState<LibraryItem | null>(item);
  if (item && item !== shown) setShown(item);

  const close = () => {
    setDirty(false);
    setSaving(false);
    onClose();
  };

  return (
    <SidePanel
      open={!!item}
      onClose={close}
      title={shown?.kind === "VIDEO" ? "Video details" : "Photo details"}
      subtitle="Changes here apply everywhere this file is used on your website."
      width="lg"
      dirty={dirty}
      footer={(requestClose) => (
        <>
          <Button variant="secondary" onClick={requestClose}>{dirty ? "Cancel" : "Close"}</Button>
          <Button type="submit" form={formId} loading={saving} disabled={!item}>Save changes</Button>
        </>
      )}
    >
      {shown && (
        <DetailsBody
          key={shown.id}
          item={shown}
          formId={formId}
          setDirty={setDirty}
          setSaving={setSaving}
          onChange={onChange}
          onDeleted={(id) => {
            close();
            onDeleted(id);
          }}
          tagSuggestions={tagSuggestions}
        />
      )}
    </SidePanel>
  );
}

function Section({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <div>
        <h3 className="font-heading text-[1.1rem]">{title}</h3>
        {help && <p className="mt-0.5 text-[0.82rem] text-muted">{help}</p>}
      </div>
      {children}
    </section>
  );
}

function DetailsBody({
  item,
  formId,
  setDirty,
  setSaving,
  onChange,
  onDeleted,
  tagSuggestions,
}: {
  item: LibraryItem;
  formId: string;
  setDirty: (d: boolean) => void;
  setSaving: (s: boolean) => void;
  onChange: (item: LibraryItem) => void;
  onDeleted: (id: string) => void;
  tagSuggestions: string[];
}) {
  const { form, submit, saving } = useActionForm({
    schema: mediaDetailsSchema,
    defaultValues: {
      id: item.id,
      alt: item.alt,
      caption: item.caption ?? "",
      credit: item.credit ?? "",
      tags: item.tags,
      focalX: item.focalX,
      focalY: item.focalY,
    },
    action: saveMediaDetails,
    successMessage: "Saved.",
    onSuccess: (_res, v) =>
      onChange({
        ...item,
        alt: v.alt,
        caption: v.caption || null,
        credit: v.credit || null,
        tags: [...new Set(v.tags.map((t) => t.toLowerCase()))],
        focalX: v.focalX,
        focalY: v.focalY,
      }),
  });
  const noun = item.kind === "VIDEO" ? "video" : "photo";

  return (
    <div className="flex flex-col gap-6">
      <Preview item={item} />

      <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId, setDirty, setSaving }}>
        <AltField noun={noun} />
        <TextField name="caption" label="Caption" help="Optional. A line shown under the picture when someone opens it." maxLength={500} />
        <TextField name="credit" label="Credit" help="Optional. Who took the picture, if you want to name them." maxLength={200} />
        <FormField name="tags" label="Tags" help="Optional. Words that help you find this file later, like “plating” or “summer”. Press Enter after each one.">
          {({ field, id }) => (
            <TagsInput id={id} value={field.value ?? []} onChange={(v) => field.onChange(v.map((t) => t.toLowerCase()))} suggestions={tagSuggestions.slice(0, 8)} placeholder="Add a tag" />
          )}
        </FormField>
        <FocalSection item={item} />
      </ItemForm>

      <FileDetails item={item} />
      <ManageFile item={item} onChange={onChange} onDeleted={onDeleted} noun={noun} />
    </div>
  );
}

function Preview({ item }: { item: LibraryItem }) {
  if (item.kind === "VIDEO") {
    return (
      <video
        key={item.url}
        src={item.url}
        poster={item.posterUrl ?? undefined}
        controls
        playsInline
        preload="metadata"
        className="max-h-[24rem] w-full rounded-theme bg-black"
      >
        Your browser cannot play this video.
      </video>
    );
  }
  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-theme border border-border bg-border/40" style={{ aspectRatio: item.width && item.height ? item.width / item.height : 4 / 3, maxWidth: `${24 * (item.width && item.height ? item.width / item.height : 4 / 3)}rem` }}>
      <Image src={item.url} alt={item.alt} fill sizes="(max-width: 720px) 100vw, 640px" className="object-contain" />
    </div>
  );
}

function AltField({ noun }: { noun: string }) {
  const { control } = useFormContext();
  const alt = useWatch({ control, name: "alt" }) as string | undefined;
  const empty = !alt?.trim();
  return (
    <FormField
      name="alt"
      label="Description"
      help={`Describe the ${noun} for people who can't see it. Screen readers and Google read this, so it helps visitors and your search ranking.`}
      hint={`${alt?.length ?? 0}/300`}
    >
      {({ field, id, invalid }) => (
        <>
          <Textarea
            id={id}
            rows={3}
            maxLength={300}
            placeholder="Example: Slow-cooked lamb shoulder with roasted carrots on a white plate"
            aria-invalid={invalid || undefined}
            {...field}
            value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
          {empty && (
            <p className="flex items-start gap-1.5 rounded-theme-sm bg-amber-50 px-3 py-2 text-[0.82rem] text-amber-800">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> No description yet. Please add one so everyone can enjoy your website.
            </p>
          )}
        </>
      )}
    </FormField>
  );
}

function FocalSection({ item }: { item: LibraryItem }) {
  const { control, setValue } = useFormContext();
  const x = Number(useWatch({ control, name: "focalX" }) ?? 50);
  const y = Number(useWatch({ control, name: "focalY" }) ?? 50);
  const still = item.kind === "VIDEO" ? item.posterUrl : item.url;
  const set = (nx: number, ny: number) => {
    setValue("focalX", nx, { shouldDirty: true });
    setValue("focalY", ny, { shouldDirty: true });
  };
  return (
    <Section
      title="Keep this part in view"
      help={`Click or drag on the ${item.kind === "VIDEO" ? "still picture" : "picture"} to mark the most important part, such as the dish or a face. When your website crops the ${item.kind === "VIDEO" ? "video" : "picture"} to fit a space, this part stays visible.`}
    >
      {still ? (
        <>
          <FocalPointPicker image={{ url: still, width: item.width, height: item.height }} x={x} y={y} onChange={set} />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted">How it will look when cropped</p>
            <Button variant="ghost" size="sm" onClick={() => set(50, 50)} disabled={x === 50 && y === 50}>Reset to centre</Button>
          </div>
          <CropPreviews image={{ url: still }} x={x} y={y} />
        </>
      ) : (
        <p className="rounded-theme-sm bg-border/50 px-3 py-2 text-sm text-muted">This video has no still picture to choose from, so it will be centred when cropped.</p>
      )}
    </Section>
  );
}

function FileDetails({ item }: { item: LibraryItem }) {
  const ext = extOf(item.url);
  const rows: [string, string][] = [
    ["Type", `${item.kind === "VIDEO" ? "Video" : "Photo"}${ext ? ` (${ext})` : ""}`],
    ["Size", formatBytes(item.bytes) || "Unknown"],
    ["Dimensions", item.width && item.height ? `${item.width} × ${item.height} pixels` : "Unknown"],
    ...(item.kind === "VIDEO" && item.duration ? ([["Length", duration(item.duration)]] as [string, string][]) : []),
    ["Stored", STORED_IN[item.provider]],
    ["Added", new Date(item.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })],
  ];
  return (
    <Section title="File details">
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[0.9rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function ManageFile({ item, onChange, onDeleted, noun }: { item: LibraryItem; onChange: (i: LibraryItem) => void; onDeleted: (id: string) => void; noun: string }) {
  const [uses, setUses] = useState<MediaUse[] | null>(null);
  const [usageError, setUsageError] = useState(false);
  const [askReplace, setAskReplace] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const itemRef = useRef(item);
  useEffect(() => {
    itemRef.current = item;
  });

  useEffect(() => {
    let alive = true;
    getMediaUsage({ id: item.id })
      .then((res) => {
        if (!alive) return;
        if (res.ok && res.data) setUses(res.data);
        else setUsageError(true);
      })
      .catch(() => alive && setUsageError(true));
    return () => {
      alive = false;
    };
  }, [item.id]);

  async function copyUrl() {
    const full = new URL(item.url, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      toast.success("Web address copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Couldn't copy automatically. The address is ${full}`);
    }
  }

  async function replace(file: File) {
    const c = classifyFile(file);
    if (!c.ok) return void toast.error(c.error);
    if (c.kind !== item.kind) return void toast.error(item.kind === "VIDEO" ? "Please choose a video to replace a video." : "Please choose a photo to replace a photo.");
    setProgress(0);
    try {
      const media = await uploadFile(file, { replaceId: item.id, onProgress: setProgress });
      onChange({ ...itemRef.current, ...media, bytes: file.size });
      toast.success("File replaced everywhere it's used.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The upload failed. Please try again.");
    } finally {
      setProgress(null);
    }
  }

  async function remove() {
    const res = notify(await deleteMediaItem({ id: item.id }));
    if (res.ok) onDeleted(item.id);
    else setAskDelete(false);
  }

  const inUse = !!uses && uses.length > 0;
  return (
    <Section title="This file" help="Swap it for a new one, copy its web address, or delete it.">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setAskReplace(true)} loading={progress !== null}>
          {progress === null ? <Replace className="size-4" /> : null}
          {progress === null ? "Replace file" : `Uploading ${progress}%`}
        </Button>
        <Button variant="secondary" onClick={() => void copyUrl()}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy web address
        </Button>
        <input
          ref={fileRef}
          type="file"
          hidden
          accept={ACCEPT_ATTR}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void replace(f);
          }}
        />
      </div>
      {progress !== null && (
        <div role="progressbar" aria-label="Uploading the new file" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1.5 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
      )}

      <Field label="Where it's used">
        {usageError ? (
          <p className="text-sm text-red-700">We could not check where this {noun} is used. Please close this panel and try again.</p>
        ) : uses === null ? (
          <p className="text-sm text-muted">Checking…</p>
        ) : uses.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-muted"><CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> Not used anywhere on your website yet.</p>
        ) : (
          <>
            <p className="text-sm font-semibold">Used in:</p>
            <ul className="flex flex-col gap-1 text-[0.9rem]">
              {uses.map((u, i) => (
                <li key={`${u.href}-${u.label}-${i}`}>
                  <Link href={u.href} className="text-primary underline underline-offset-2 hover:no-underline">{u.label}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Field>

      <div className="flex flex-col items-start gap-2 rounded-theme border border-red-200 bg-red-50/50 p-3.5">
        <Button variant="danger" onClick={() => setAskDelete(true)} disabled={uses === null || inUse}>
          <Trash2 className="size-4" /> Delete this {noun}
        </Button>
        <p className="text-[0.82rem] text-muted">
          {inUse
            ? `You can't delete this ${noun} while it's in use. Change the places listed above first, then come back.`
            : `Deleting removes the ${noun} from your library for good.`}
        </p>
      </div>

      <ConfirmDialog
        open={askReplace}
        onClose={() => setAskReplace(false)}
        onConfirm={() => {
          setAskReplace(false);
          fileRef.current?.click();
        }}
        danger={false}
        title={`Replace this ${noun}?`}
        message={`The new file will take this ${noun}'s place everywhere it's used on your website${inUse ? ` (${uses.length} ${uses.length === 1 ? "place" : "places"})` : ""}. The old file is deleted and can't be brought back. The description, tags and focal point stay as they are.`}
        confirmLabel="Choose the new file"
        cancelLabel="Cancel"
      />
      <ConfirmDialog
        open={askDelete}
        onClose={() => setAskDelete(false)}
        onConfirm={remove}
        title={`Delete this ${noun}?`}
        message={`This ${noun} will be deleted from your library for good. This can't be undone.`}
        confirmLabel={`Yes, delete the ${noun}`}
      />
    </Section>
  );
}
