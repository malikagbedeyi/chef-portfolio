import { NextResponse } from "next/server";
import { AuthError, assertSameOrigin, requireAdmin } from "@/lib/auth";
import { classifyFile } from "@/lib/media-types";
import { cloudinaryConfigured, saveLocalUpload } from "@/lib/storage";
import { invalidate } from "@/lib/revalidate";
import { TAGS } from "@/lib/cache-tags";
import { logAudit } from "@/lib/audit";
import { UserError } from "@/server/actions/_helpers";


/** Local-mode upload (development only, used when Cloudinary is not configured). */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const admin = await requireAdmin();
    if (cloudinaryConfigured() || process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Photo and video uploads are not switched on for this website yet. Please ask your developer to finish the photo storage set-up." }, { status: 400 });
    }
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file was sent." }, { status: 400 });
    const c = classifyFile({ name: file.name, type: file.type, size: file.size });
    if (!c.ok) return NextResponse.json({ error: c.error }, { status: 400 });

    const poster = form.get("poster");
    const num = (k: string) => {
      const v = Number(form.get(k));
      return Number.isFinite(v) && v > 0 ? v : null;
    };
    const replaceId = typeof form.get("replaceId") === "string" && form.get("replaceId") ? String(form.get("replaceId")) : null;
    const media = await saveLocalUpload({
      buffer: Buffer.from(await file.arrayBuffer()),
      filename: file.name,
      type: file.type,
      poster: poster instanceof File && poster.size > 0 ? Buffer.from(await poster.arrayBuffer()) : null,
      width: num("width"),
      height: num("height"),
      duration: num("duration"),
      replaceId,
    });
    await logAudit({
      userId: admin.id,
      action: replaceId ? "updated" : "created",
      entity: "Media",
      entityId: media.id,
      summary: replaceId ? `Replaced a file in the Media Library (${file.name})` : `Uploaded “${file.name}” to the Media Library`,
    });
    if (replaceId) invalidate(TAGS.media);
    return NextResponse.json({ media });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: 401 });
    if (err instanceof UserError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[upload]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload failed." }, { status: 500 });
  }
}
