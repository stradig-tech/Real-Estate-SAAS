import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminRole } from "@/lib/auth";

const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawSlot = String(formData.get("slot") || "logo").replace(/[^a-z0-9_-]/gi, "");
    const slot = rawSlot || "logo";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Logo must be smaller than 2 MB." }, { status: 400 });
    }

    const ext = EXT_BY_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Upload PNG, JPG, WEBP, SVG, or ICO." },
        { status: 400 }
      );
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const filename = `${slot}-${crypto.randomUUID().slice(0, 10)}.${ext}`;
    const targetPath = path.join(UPLOAD_DIR, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, bytes);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
      size: file.size,
    });
  } catch {
    return NextResponse.json({ error: "Failed to upload logo." }, { status: 500 });
  }
}
