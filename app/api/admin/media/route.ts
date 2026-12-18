import { connection, NextResponse, type NextRequest } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { cloudinaryConfigured } from "@/lib/storage";

/** List the media library for pickers and the library screen. ?q=&kind=IMAGE|VIDEO&tag=&take=&skip= */
export async function GET(req: NextRequest) {
  await connection(); // always per-request: this answers for the signed-in person only
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim();
    const kindParam = sp.get("kind");
    const kind: "IMAGE" | "VIDEO" | undefined = kindParam === "IMAGE" || kindParam === "VIDEO" ? kindParam : undefined;
    const tag = sp.get("tag")?.trim();
    const take = Math.min(Number(sp.get("take")) || 60, 120);
    const skip = Number(sp.get("skip")) || 0;
    const where = {
      ...(kind ? { kind } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(q
        ? {
            OR: [
              { alt: { contains: q, mode: "insensitive" as const } },
              { caption: { contains: q, mode: "insensitive" as const } },
              { credit: { contains: q, mode: "insensitive" as const } },
              { url: { contains: q, mode: "insensitive" as const } },
              { tags: { has: q.toLowerCase() } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      prisma.media.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take,
        skip,
        select: { ...mediaSelect, tags: true, bytes: true, createdAt: true },
      }),
      prisma.media.count({ where }),
    ]);
    return NextResponse.json({
      total,
      localMode: !cloudinaryConfigured(),
      items: rows.map((r) => ({ ...toMediaView(r)!, tags: r.tags, bytes: r.bytes, createdAt: r.createdAt.toISOString() })),
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: 401 });
    console.error("[media list]", err);
    return NextResponse.json({ error: "Could not load the library." }, { status: 500 });
  }
}
