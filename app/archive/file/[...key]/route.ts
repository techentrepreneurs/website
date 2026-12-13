import { readFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { canRead } from "@/lib/archive/access";

// Archive files (attachments, link-preview images, avatars, emoji), checked
// against the archive's access mode, then served from wherever they are kept:
// ARCHIVE_FILES_URL (public base URL), an S3-compatible bucket (presigned, one
// hour), or ARCHIVE_FILES_DIR (a local folder, for development).

const TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
  avif: "image/avif", svg: "image/svg+xml", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
  pdf: "application/pdf", json: "application/json",
};

function redirect(url: string) {
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, max-age=3000" } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const parts = key.map((part) => decodeURIComponent(part));
  if (!(await canRead()) || parts.some((part) => !part || part === ".." || part.includes("/") || part.includes("\\"))) {
    return new Response("Not found", { status: 404 });
  }
  const objectKey = parts.join("/");
  const encoded = parts.map(encodeURIComponent).join("/");

  if (process.env.ARCHIVE_FILES_URL) {
    return redirect(`${process.env.ARCHIVE_FILES_URL.replace(/\/$/, "")}/${encoded}`);
  }

  const { ARCHIVE_S3_ENDPOINT, ARCHIVE_S3_BUCKET, ARCHIVE_S3_KEY_ID, ARCHIVE_S3_SECRET } = process.env;
  if (ARCHIVE_S3_ENDPOINT && ARCHIVE_S3_BUCKET && ARCHIVE_S3_KEY_ID && ARCHIVE_S3_SECRET) {
    const client = new AwsClient({ accessKeyId: ARCHIVE_S3_KEY_ID, secretAccessKey: ARCHIVE_S3_SECRET, service: "s3", region: "auto" });
    const url = `${ARCHIVE_S3_ENDPOINT.replace(/\/$/, "")}/${ARCHIVE_S3_BUCKET}/${encoded}?X-Amz-Expires=3600`;
    const signed = await client.sign(new Request(url), { aws: { signQuery: true } });
    return redirect(signed.url);
  }

  if (process.env.ARCHIVE_FILES_DIR) {
    try {
      const body = await readFile(path.join(process.env.ARCHIVE_FILES_DIR, ...parts));
      const type = TYPES[objectKey.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
      return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=86400" } });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }
  return new Response("Not found", { status: 404 });
}
