import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  const adminToken = request.headers.get("x-admin-token") || "";

  if (!adminToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  try {
    const verifyRes = await fetch(`${apiUrl}/api/admin/me`, {
      headers: { Authorization: `Bearer ${adminToken}`, Accept: "application/json" },
      cache: "no-store",
    });
    if (!verifyRes.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Auth check failed" }, { status: 502 });
  }

  const body = await request.json().catch(() => ({}));
  const tags = Array.isArray(body.tags) ? body.tags.filter((t: unknown): t is string => typeof t === "string") : [];
  const paths = Array.isArray(body.paths) ? body.paths.filter((p: unknown): p is string => typeof p === "string") : [];

  const safePaths = paths.filter((p: string) => p.startsWith("/") && !p.startsWith("//"));
  const singlePath = typeof body.path === "string" && body.path.startsWith("/") && !body.path.startsWith("//")
    ? [body.path]
    : [];

  const allPaths = Array.from(new Set([...safePaths, ...singlePath]));

  try {
    for (const tag of tags) {
      revalidateTag(tag);
    }
    for (const path of allPaths) {
      revalidatePath(path);
    }
    return NextResponse.json({
      revalidated: true,
      tags,
      paths: allPaths,
      now: Date.now(),
    });
  } catch {
    return NextResponse.json({ error: "Error revalidating" }, { status: 500 });
  }
}